import nodemailer from 'nodemailer';
import { Readable } from 'stream';
import { env } from '../config/env';
import { logger } from '../utils/logger';

const transporter = nodemailer.createTransport({
  host: env.SMTP_HOST,
  port: Number(env.SMTP_PORT) || 587,
  secure: env.SMTP_SECURE === 'true',
  auth: {
    user: env.SMTP_USER,
    pass: env.SMTP_PASS,
  },
});

export async function sendInviteEmail(
  to: string,
  inviteCode: string,
  role: string,
): Promise<void> {
  try {
    await transporter.sendMail({
      from: `"NetaWin" <${env.FROM_EMAIL}>`,
      to,
      subject: 'You have been invited to join a NetaWin campaign team',
      text: `You have been invited to join a campaign team as ${role}.\n\nYour invite code is: ${inviteCode}\n\nThis code is valid for 48 hours. Use it at the NetaWin app to create your account.\n\nIf you did not expect this invitation, you can ignore this email.`,
    });
  } catch (error) {
    logger.error({ error, to }, 'Failed to send invite email');
  }
}

export async function sendCancellationEmail(
  to: string,
  planTier: string,
  periodEnd: Date,
): Promise<void> {
  try {
    await transporter.sendMail({
      from: `"NetaWin" <${env.FROM_EMAIL}>`,
      to,
      subject: 'Your NetaWin subscription has been cancelled',
      text: `Your ${planTier} subscription has been cancelled.\n\nYou will continue to have full access until ${periodEnd.toLocaleDateString('en-IN')}. After that date, your account will be set to read-only mode.\n\nIf this was a mistake, you can reactivate your subscription before the period end.\n\nThank you for using NetaWin.`,
    });
  } catch (error) {
    logger.error({ error, to }, 'Failed to send cancellation email');
  }
}

export async function sendKycDailyReport(
  to: string[],
  summary: { approved: number; rejected: number; totalPending: number },
): Promise<void> {
  try {
    const date = new Date().toLocaleDateString('en-IN');
    await transporter.sendMail({
      from: `"NetaWin System" <${env.FROM_EMAIL}>`,
      to: to.join(','),
      subject: `Daily KYC Summary Report - ${date}`,
      text: `Hello Admin,

Here is the summary of KYC activity for the last 24 hours:

- Approved: ${summary.approved}
- Rejected: ${summary.rejected}

Current Pending Backlog: ${summary.totalPending}

Best regards,
Team NetaWin`,
    });
  } catch (error) {
    logger.error({ error }, 'Failed to send KYC daily report email');
  }
}

export async function sendKycStatusEmail(
  to: string,
  fullName: string,
  status: 'APPROVED' | 'REJECTED',
  reason?: string,
): Promise<void> {
  try {
    const subject = status === 'APPROVED' 
      ? 'KYC Verification Successful - NetaWin' 
      : 'KYC Verification Failed - NetaWin';
    
    const text = status === 'APPROVED'
      ? `Hello ${fullName},\n\nYour KYC verification has been successful. You now have full access to your NetaWin dashboard.\n\nBest regards,\nTeam NetaWin`
      : `Hello ${fullName},\n\nYour KYC verification was not successful.\n\nReason: ${reason || 'Documents were unclear or did not match.'}\n\nPlease log in to your account to retry the verification process.\n\nBest regards,\nTeam NetaWin`;

    await transporter.sendMail({
      from: `"NetaWin" <${env.FROM_EMAIL}>`,
      to,
      subject,
      text,
    });
  } catch (error) {
    logger.error({ error, to, status }, 'Failed to send KYC status email');
  }
}

export async function sendSimpleEmail(to: string, subject: string, text: string): Promise<void> {
  try {
    await transporter.sendMail({
      from: `"NetaWin" <${env.FROM_EMAIL}>`,
      to,
      subject,
      text,
    });
  } catch (error) {
    logger.error({ error, to, subject }, 'Failed to send email');
  }
}

export const SimpleEmailService = {
  send: sendSimpleEmail,
};

export async function sendNotificationDigestEmail(
  to: string,
  fullName: string,
  data: { unreadCount: number; recentNotifications: any[] },
): Promise<void> {
  try {
    if (data.unreadCount === 0 && data.recentNotifications.length === 0) return;

    const notificationList = data.recentNotifications
      .map((n) => `- ${n.title}: ${n.body}`)
      .join('\n');

    await transporter.sendMail({
      from: `"NetaWin Notifications" <${env.FROM_EMAIL || 'notifications@netawin.com'}>`,
      to,
      subject: `Your Daily Campaign Summary - ${new Date().toLocaleDateString('en-IN')}`,
      text: `Hello ${fullName},

You have ${data.unreadCount} new notifications from the last 24 hours.

Recent updates:
${notificationList || 'No specific updates to show.'}

Log in to your dashboard to see more details.

Best regards,
Team NetaWin`,
    });
  } catch (error) {
    logger.error({ error, to }, 'Failed to send notification digest email');
  }
}

export const EmailService = {
  /**
   * Sends an email with the invoice PDF attached.
   */
  async sendInvoiceEmail(to: string, pdfStream: Readable, invoiceNumber: string): Promise<void> {
    try {
      await transporter.sendMail({
        from: `"NetaWin Billing" <${env.FROM_EMAIL || 'billing@netawin.com'}>`,
        to,
        subject: `Invoice ${invoiceNumber} from NetaWin`,
        text: `Hello,

Please find attached your invoice ${invoiceNumber} for your recent payment on NetaWin.

Thank you for your support!`,
        attachments: [
          {
            filename: `invoice-${invoiceNumber}.pdf`,
            content: pdfStream,
          },
        ],
      });
    } catch (error) {
      logger.error({ error, to, invoiceNumber }, 'Failed to send invoice email');
      // We swallow the error to prevent payment flow disruption, but it is logged.
    }
  },
};