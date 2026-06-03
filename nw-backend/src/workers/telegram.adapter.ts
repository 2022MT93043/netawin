import axios from 'axios';
import { ChannelAdapter, ChannelConfig } from '../types/publishing';
import { PublishChannel as PrismaPublishChannel } from '@prisma/client';
import prisma from '../lib/prisma';

export class TelegramAdapter implements ChannelAdapter {
  readonly channel = PrismaPublishChannel.TELEGRAM;

  async send(
    contentPayload: { message: string; mediaUrls?: string[] },
    channelConfig: ChannelConfig
  ) {
    const botToken = channelConfig.accessToken;
    const chatId = channelConfig.pageId;

    if (!chatId) throw new Error('Telegram Chat ID (pageId) is required');

    const hasMedia = contentPayload.mediaUrls && contentPayload.mediaUrls.length > 0;
    const endpoint = `https://api.telegram.org/bot${botToken}/${hasMedia ? 'sendPhoto' : 'sendMessage'}`;

    const body: any = {
      chat_id: chatId,
      parse_mode: 'HTML'
    };

    if (hasMedia) {
      body.photo = contentPayload.mediaUrls![0];
      body.caption = contentPayload.message;
    } else {
      body.text = contentPayload.message;
    }

    const response = await axios.post(endpoint, body);
    
    return {
      externalId: response.data.result.message_id.toString(),
      providerResponse: response.data
    };
  }

  async getDeliveryStatus(_externalId: string, _channelConfig: ChannelConfig) {
    // Telegram Bot API does not provide read receipts via the standard message API
    return { status: 'SENT' as const, providerResponse: {} };
  }

  async handleTokenExpiry(channelConfigId: string) {
    await prisma.channelConfig.update({
      where: { id: channelConfigId },
      data: { isActive: false }
    });
  }
}