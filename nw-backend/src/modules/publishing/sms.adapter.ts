import { ChannelAdapter, ChannelConfig } from '../../types/publishing';
import { PublishChannel as PrismaPublishChannel } from '@prisma/client';
import { env } from '../../config/env';
import prisma from '../../lib/prisma';
import axios from 'axios';

export class SmsAdapter implements ChannelAdapter {
  readonly channel = PrismaPublishChannel.SMS;

  async send(contentPayload: any, channelConfig: ChannelConfig) {
    const targetPhone = channelConfig.pageId;
    if (!targetPhone) throw new Error('Target phone number (pageId) is required');

    // Using MSG91 Send SMS API (v5)
    // MSG91 handles Unicode/local languages automatically when sending via JSON API
    const authKey = env.MSG91_AUTH_KEY;
    const templateId = contentPayload.templateName; // Use templateName as MSG91 template_id

    const response = await axios.post(
      'https://control.msg91.com/api/v5/sms',
      {
        template_id: templateId,
        recipients: [
          {
            mobiles: targetPhone.replace('+', ''),
            // Pass template variables for dynamic personalization in local languages
            ...contentPayload.templateVariables
          }
        ]
      },
      {
        headers: {
          authkey: authKey,
          'Content-Type': 'application/json'
        }
      }
    );

    return {
      externalId: response.data.request_id,
      providerResponse: response.data,
    };
  }

  async getDeliveryStatus(_externalId: string, _channelConfig: ChannelConfig) {
    // Implementation would fetch Twilio message status
    return { status: 'SENT' as const, providerResponse: {} };
  }

  async handleTokenExpiry(channelConfigId: string) {
    await prisma.channelConfig.update({
      where: { id: channelConfigId },
      data: { isActive: false }
    });
  }
}