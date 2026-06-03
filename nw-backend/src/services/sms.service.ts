import { env } from '../config/env';
import { createLogger } from '../utils/logger';

const log = createLogger('sms');

interface SendSmsOptions {
  to: string; // E.164 format, e.g. +919876543210
  message: string;
}

async function sendViaTwilio({ to, message }: SendSmsOptions): Promise<void> {
  const auth = Buffer.from(`${env.TWILIO_ACCOUNT_SID}:${env.TWILIO_AUTH_TOKEN}`).toString('base64');

  const res = await fetch(
    `https://api.twilio.com/2010-04-01/Accounts/${env.TWILIO_ACCOUNT_SID}/Messages.json`,
    {
      method: 'POST',
      headers: {
        Authorization: `Basic ${auth}`,
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: new URLSearchParams({
        To: to,
        From: env.TWILIO_PHONE_NUMBER!,
        Body: message,
      }),
    },
  );

  if (!res.ok) {
    const body = await res.text();
    throw new Error(`Twilio error ${res.status}: ${body}`);
  }
}

export async function sendSms(phone: string, message: string): Promise<void> {
  if (env.TWILIO_ACCOUNT_SID && env.TWILIO_AUTH_TOKEN && env.TWILIO_PHONE_NUMBER) {
    await sendViaTwilio({ to: phone, message });
  } else {
    log.debug({ phone, message }, 'Dev SMS (Twilio not configured)');
  }
}

export async function sendOtpSms(phone: string, otp: string): Promise<void> {
  await sendSms(phone, `Your NetaWin OTP is ${otp}. Valid for 5 minutes. Do not share.`);
}

export async function sendInviteSms(phone: string, inviteCode: string): Promise<void> {
  await sendSms(phone, `You've been invited to join a NetaWin campaign team. Use code ${inviteCode} to accept. Valid for 48 hours.`);
}
