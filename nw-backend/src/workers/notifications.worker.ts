import { Worker } from 'bullmq';
import { getWorkerConnection, getNotificationsQueue } from './queues';
import { prisma } from '../config/database';
import { sendNotificationDigestEmail } from '../services/email.service';
import { sendSms } from '../services/sms.service';
import { logger } from '../utils/logger';

async function processRenewalReminder(): Promise<void> {
  const now = new Date();

  for (const days of [30, 15, 7, 3, 1]) {
    const windowStart = new Date(now);
    windowStart.setDate(windowStart.getDate() + days);
    windowStart.setUTCHours(0, 0, 0, 0);
    const windowEnd = new Date(windowStart);
    windowEnd.setUTCHours(23, 59, 59, 999);

    const subs = await prisma.subscription.findMany({
      where: {
        status: { in: ['ACTIVE', 'TRIALING'] },
        currentPeriodEnd: { gte: windowStart, lte: windowEnd },
      },
      select: { candidateId: true, planTier: true, currentPeriodEnd: true },
    });

    for (const sub of subs) {
      const user = await prisma.user.findFirst({
        where: { candidateId: sub.candidateId, isActive: true },
        select: { id: true },
      });
      if (!user) continue;

      await prisma.notification.create({
        data: {
          candidateId: sub.candidateId,
          userId: user.id,
          type: 'SUBSCRIPTION_EXPIRING',
          title: `Subscription renews in ${days} day${days === 1 ? '' : 's'}`,
          body: `Your ${sub.planTier} plan renews on ${sub.currentPeriodEnd.toLocaleDateString('en-IN')}. Ensure your payment details are up to date.`,
        },
      }).catch(() => {});
    }

    if (subs.length > 0) {
      logger.info({ days, count: subs.length }, '[notifications-worker] renewal reminders sent');
    }
  }
}

async function processAreaBrief(data: { candidateId: string; tierChanges: number }): Promise<void> {
  const { candidateId, tierChanges } = data;

  const user = await prisma.user.findFirst({
    where: { candidateId, isActive: true },
    select: { id: true },
  });
  if (!user) return;

  await prisma.notification.create({
    data: {
      candidateId,
      userId: user.id,
      type: 'SYSTEM',
      title: 'Daily Area Intelligence Brief',
      body: `${tierChanges} area tier change${tierChanges === 1 ? '' : 's'} detected. Review your opportunity dashboard.`,
    },
  });
}

async function processLowTurnoutAlert(data: {
  candidateId: string;
  boothId: string;
  hour: number;
  estimatedTurnout: number;
}): Promise<void> {
  const { candidateId, boothId, hour, estimatedTurnout } = data;

  const [booth, users] = await Promise.all([
    prisma.geoNode.findUnique({ where: { id: boothId }, select: { name: true, boothNumber: true } }),
    prisma.user.findMany({
      where: { candidateId, isActive: true, role: { in: ['CAMPAIGN_MANAGER', 'CANDIDATE'] } },
      select: { id: true },
    }),
  ]);

  for (const user of users) {
    await prisma.notification.create({
      data: {
        candidateId,
        userId: user.id,
        type: 'BOOTH_TURNOUT_ALERT',
        title: 'Low Voter Turnout Alert',
        body: `Booth ${booth?.boothNumber ?? boothId} (${booth?.name ?? ''}) reports only ${estimatedTurnout.toFixed(1)}% turnout at ${hour}:00. Mobilise field agents immediately.`,
      },
    }).catch(() => {});
  }
}

async function processConsentWithdrawalNotification(data: {
  phone: string;
  candidateName: string;
  consentType: string;
  channels: Array<'WHATSAPP' | 'SMS'>;
}): Promise<void> {
  const message = `Your consent for ${data.consentType} with ${data.candidateName} has been withdrawn. If this was not you, please contact support.`;

  if (data.channels.includes('SMS')) {
    await sendSms(data.phone, message).catch((err) =>
      logger.warn({ err, phone: data.phone }, '[notifications-worker] failed to send withdrawal SMS'),
    );
  }

  if (data.channels.includes('WHATSAPP')) {
    logger.info({ phone: data.phone, candidateName: data.candidateName }, '[notifications-worker] consent withdrawal WhatsApp notification queued');
  }
}

async function processDailyDigests(): Promise<void> {
  const since = new Date(Date.now() - 24 * 60 * 60 * 1000);

  const users = await prisma.user.findMany({
    where: { isActive: true },
    select: { id: true, email: true, fullName: true },
  });

  for (const user of users) {
    const [unreadCount, recentNotifications] = await Promise.all([
      prisma.notification.count({ where: { userId: user.id, isRead: false } }),
      prisma.notification.findMany({
        where: { userId: user.id, createdAt: { gte: since } },
        select: { title: true, body: true },
        take: 10,
        orderBy: { createdAt: 'desc' },
      }),
    ]);

    if (unreadCount > 0 || recentNotifications.length > 0) {
      await sendNotificationDigestEmail(user.email, user.fullName, { unreadCount, recentNotifications }).catch(
        (err) => logger.warn({ err, userId: user.id }, '[notifications-worker] digest email failed'),
      );
    }
  }

  logger.info({ users: users.length }, '[notifications-worker] daily digests processed');
}

export function startNotificationsWorker(): { stop: () => Promise<void>; scheduleDaily: () => void } | null {
  const conn = getWorkerConnection();
  if (!conn) {
    logger.info('[notifications-worker] disabled — REDIS_URL not set');
    return null;
  }

  const worker = new Worker(
    'notifications',
    async (job) => {
      switch (job.name) {
        case 'renewal-reminder':
          await processRenewalReminder();
          break;
        case 'area-brief':
          await processAreaBrief(job.data as Parameters<typeof processAreaBrief>[0]);
          break;
        case 'low-turnout-alert':
          await processLowTurnoutAlert(job.data as Parameters<typeof processLowTurnoutAlert>[0]);
          break;
        case 'send-consent-withdrawal-notification':
          await processConsentWithdrawalNotification(job.data as Parameters<typeof processConsentWithdrawalNotification>[0]);
          break;
        case 'send-daily-digests':
          await processDailyDigests();
          break;
        default:
          logger.warn({ jobName: job.name }, '[notifications-worker] unknown job type');
      }
    },
    { connection: conn, concurrency: 2 },
  );

  worker.on('completed', (job) => logger.info({ jobId: job.id, name: job.name }, '[notifications-worker] done'));
  worker.on('failed', (job, err) => logger.error({ jobId: job?.id, err }, '[notifications-worker] failed'));
  worker.on('error', (err) => logger.error({ err }, '[notifications-worker] error'));

  logger.info('[notifications-worker] started');

  function scheduleDaily(): void {
    const queue = getNotificationsQueue();
    if (!queue) return;
    // Renewal reminders at 09:00 IST (03:30 UTC)
    queue
      .add('renewal-reminder', {}, { repeat: { pattern: '30 3 * * *', tz: 'UTC' }, jobId: 'renewal-reminder-daily' })
      .catch((err) => logger.error({ err }, '[notifications-worker] failed to schedule renewal-reminder'));
    // Daily digest at 08:00 IST (02:30 UTC)
    queue
      .add('send-daily-digests', {}, { repeat: { pattern: '30 2 * * *', tz: 'UTC' }, jobId: 'daily-digest' })
      .catch((err) => logger.error({ err }, '[notifications-worker] failed to schedule daily digest'));
  }

  return { stop: () => worker.close(), scheduleDaily };
}
