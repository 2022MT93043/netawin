import nodemailer from 'nodemailer';
import { ChannelAdapter, ChannelConfig } from '../../types/publishing';
import { PublishChannel as PrismaPublishChannel } from '@prisma/client';
import { env } from '../../config/env';
import prisma from '../../lib/prisma';

export class EmailAdapter implements ChannelAdapter {
  readonly channel = PrismaPublishChannel.EMAIL;
  private transporter: nodemailer.Transporter;

  constructor() {
    this.transporter = nodemailer.createTransport({
      host: env.SMTP_HOST,
      port: typeof env.SMTP_PORT === 'number' ? env.SMTP_PORT : parseInt(env.SMTP_PORT || '587', 10),
      secure: env.SMTP_SECURE === 'true',
      auth: {
        user: env.SMTP_USER,
        pass: env.SMTP_PASS,
      },
    });
  }

  async send(
    contentPayload: { message: string; templateName?: string },
    channelConfig: ChannelConfig
  ) {
    const targetEmail = channelConfig.pageId; // For specific campaigns, or a list

    if (!targetEmail) throw new Error('Target email address is required');

    const info = await this.transporter.sendMail({
      from: `"NetaWin Campaign" <${env.FROM_EMAIL}>`,
      to: targetEmail,
      subject: contentPayload.templateName || 'Campaign Update',
      text: contentPayload.message,
      html: `<div style="font-family: sans-serif;">${contentPayload.message.replace(/\n/g, '<br/>')}</div>`,
    });

    return {
      externalId: info.messageId,
      providerResponse: info,
    };
  }

  async getDeliveryStatus(_externalId: string, _channelConfig: ChannelConfig) {
    // SMTP doesn't support real-time delivery status tracking via standard send
    return { status: 'SENT' as const, providerResponse: {} };
  }

  async handleTokenExpiry(channelConfigId: string) {
    await prisma.channelConfig.update({
      where: { id: channelConfigId },
      data: { isActive: false }
    });
  }
}