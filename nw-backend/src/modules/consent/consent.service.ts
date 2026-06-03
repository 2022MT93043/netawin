import { prisma } from '../../config/database';
import { SignJWT, jwtVerify } from 'jose';
import crypto from 'crypto';
import { env } from '../../config/env';
import { ValidationError, NotFoundError } from '../../utils/errors';
import { logger } from '../../utils/logger';
import { redis } from '../../config/redis';
import { getDataRetentionQueue, getNotificationsQueue } from '../../workers/queues';
import { sendOtpSms } from '../../services/sms.service';

const SECRET = new TextEncoder().encode(env.JWT_SECRET || 'dev_secret_at_least_32_chars');

const OTP_RATE_WINDOW = 300;  // 5 minutes
const OTP_RATE_MAX = 3;       // max 3 requests per window

export const ConsentPortalService = {
  /**
   * Step 1: Initiate verification by sending OTP
   */
  async initiateVerification(mobile: string) {
    // Rate-limit: max 3 OTP requests per 5-minute window
    const rateKey = `rate:otp:${mobile}`;
    const count = await redis.incr(rateKey);
    if (count === 1) await redis.expire(rateKey, OTP_RATE_WINDOW);
    if (count > OTP_RATE_MAX) {
      throw new ValidationError('Too many OTP requests. Please try again in 5 minutes.');
    }

    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const otpHash = crypto.createHash('sha256').update(otp).digest('hex');

    await prisma.otpRecord.create({
      data: {
        phone: mobile,
        otpHash,
        purpose: 'CONSENT_PORTAL_LOGIN',
        expiresAt: new Date(Date.now() + 10 * 60 * 1000),
      },
    });

    try {
      await sendOtpSms(mobile, otp);
    } catch (err) {
      logger.warn({ err, mobile }, 'Failed to send DPDP portal OTP SMS');
    }

    logger.info({ mobile, otp }, 'DPDP Portal OTP generated');

    const verificationToken = await new SignJWT({ mobile })
      .setProtectedHeader({ alg: 'HS256' })
      .setExpirationTime('15m')
      .sign(SECRET);

    return { verificationToken };
  },

  /**
   * Step 2: Confirm OTP and issue long-lived portal session token
   */
  async confirmVerification(verificationToken: string, otp: string) {
    try {
      const { payload } = await jwtVerify(verificationToken, SECRET);
      const mobile = payload.mobile as string;

      const otpHash = crypto.createHash('sha256').update(otp).digest('hex');
      const validOtp = await prisma.otpRecord.findFirst({
        where: { phone: mobile, otpHash, isUsed: false, expiresAt: { gt: new Date() } }
      });

      if (!validOtp) throw new ValidationError('Invalid or expired OTP');

      await prisma.otpRecord.update({ where: { id: validOtp.id }, data: { isUsed: true } });

      const consentToken = await new SignJWT({ mobile })
        .setProtectedHeader({ alg: 'HS256' })
        .setExpirationTime('1h')
        .sign(SECRET);

      return { consentToken };
    } catch (err) {
      throw new ValidationError('Invalid verification token');
    }
  },

  /**
   * List all active consents across all candidates for this phone number
   */
  async listVoterConsents(mobile: string) {
    const consents = await prisma.consentRecord.findMany({
      where: { voter: { phone: mobile }, status: 'ACTIVE' },
      include: {
        candidate: { select: { name: true } }
      },
      orderBy: { recordedAt: 'desc' }
    });

    return consents.map((consent) => ({
      candidateId: consent.candidateId,
      candidateName: consent.candidate?.name ?? consent.candidateId,
      purpose: consent.consentType,
      channel: consent.method,
      grantedAt: consent.recordedAt,
      expiresAt: consent.expiresAt,
    }));
  },

  /**
   * Withdraw specific consent
   */
  async withdrawConsent(consentId: string, mobile: string) {
    const record = await prisma.consentRecord.findFirst({
      where: { id: consentId, voter: { phone: mobile } }
    });

    if (!record) throw new NotFoundError('Consent record');

    const updated = await prisma.consentRecord.update({
      where: { id: consentId },
      data: { withdrawnAt: new Date(), status: 'WITHDRAWN' }
    });

    // Queue WhatsApp notification confirming withdrawal
    const voter = await prisma.voter.findUnique({
      where: { id: record.voterId },
      include: { candidate: { select: { name: true } } }
    });

    if (voter?.phone && voter.candidate) {
      await getNotificationsQueue()?.add('send-consent-withdrawal-notification', {
        phone: voter.phone,
        candidateName: voter.candidate.name,
        consentType: record.consentType,
        channels: ['WHATSAPP', 'SMS'],
      });
    }

    return updated;
  },

  /**
   * Data Access Request: Return all PII stored by a specific candidate
   */
  async getVoterData(mobile: string, candidateId: string) {
    const voter = await prisma.voter.findFirst({
      where: { phone: mobile, candidateId },
      include: {
        consentRecords: { orderBy: { recordedAt: 'desc' } },
        candidate: { select: { name: true } }
      }
    });

    if (!voter) throw new NotFoundError('No voter record found for this candidate');

    return {
      candidateId: voter.candidateId,
      candidateName: voter.candidate?.name ?? null,
      name: voter.name,
      phone: voter.phone,
      address: voter.address,
      supportStatus: voter.supportStatus,
      contactLog: {
        lastContactAt: voter.lastContactAt,
        lastContactType: voter.lastContactType,
        notes: voter.notes,
      },
      consentHistory: voter.consentRecords,
    };
  },

  /**
   * Data Erasure Request (Right to be Forgotten)
   */
  async requestErasure(mobile: string, candidateId: string, reason?: string) {
    const request = await prisma.erasureRequest.create({
      data: { phone: mobile, candidateId, reason }
    });

    await getDataRetentionQueue()?.add('process-erasure', {
      requestId: request.id,
      mobile,
      candidateId,
    });

    return { requestId: request.id, status: 'RECEIVED', sla: '72h' };
  }
};