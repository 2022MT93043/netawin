import axios from 'axios';
import { ChannelAdapter, ChannelConfig } from '../../../types/publishing';
import { PublishChannel as PrismaPublishChannel } from '@prisma/client';
import { prisma } from '../../../config/database';
import { createLogger } from '../../../utils/logger';

const log = createLogger('telegram-adapter');

export class TelegramAdapter implements ChannelAdapter {
  readonly channel = PrismaPublishChannel.TELEGRAM;

  async send(
    contentPayload: { message: string; link?: string; mediaUrls?: string[] },
    channelConfig: ChannelConfig,
  ) {
    const botToken = channelConfig.accessToken;
    const chatId = channelConfig.accountId;

    if (!botToken) {
      throw new Error('Telegram bot token is missing');
    }

    if (!chatId) {
      throw new Error('Telegram chat ID is required');
    }

    try {
      // Telegram Bot API endpoint
      const apiUrl = `https://api.telegram.org/bot${botToken}/sendMessage`;

      // Build message text
      let messageText = contentPayload.message;
      if (contentPayload.link) {
        messageText += `\n\n[Link](${contentPayload.link})`;
      }

      // Send message
      const response = await axios.post(apiUrl, {
        chat_id: chatId,
        text: messageText,
        parse_mode: 'Markdown',
      });

      const messageId = response.data.result.message_id;

      log.info({ chatId, messageId }, '[telegram-adapter] Message sent successfully');

      return {
        externalId: messageId.toString(),
        providerResponse: response.data,
      };
    } catch (error: any) {
      log.error(
        { chatId, error: error.response?.data || error.message },
        '[telegram-adapter] Failed to send Telegram message',
      );

      throw new Error(
        `Telegram messaging failed: ${error.response?.data?.description || error.message}`,
      );
    }
  }

  async getDeliveryStatus(_externalId: string, _channelConfig: ChannelConfig) {
    // Telegram doesn't provide real-time delivery status tracking
    return {
      status: 'SENT' as const,
      providerResponse: { note: 'Telegram does not track delivery status' },
    };
  }

  async handleTokenExpiry(channelConfigId: string) {
    await prisma.channelConfig.update({
      where: { id: channelConfigId },
      data: { isActive: false },
    });

    log.info(
      { channelConfigId },
      '[telegram-adapter] Channel config deactivated due to token expiry',
    );
  }
}
