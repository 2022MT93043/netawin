import axios from 'axios';
import { ChannelAdapter, ChannelConfig } from '../../../types/publishing';
import { PublishChannel as PrismaPublishChannel } from '@prisma/client';
import { prisma } from '../../../config/database';
import { createLogger } from '../../../utils/logger';

const log = createLogger('whatsapp-adapter');

export class WhatsAppAdapter implements ChannelAdapter {
  readonly channel = PrismaPublishChannel.WHATSAPP;

  // 360dialog API base URL
  private readonly API_BASE_URL = 'https://waba.360dialog.io/v1';

  /**
   * Send a WhatsApp message to a broadcast list using 360dialog API
   * Supports approved templates with dynamic variables
   */
  async send(
    contentPayload: {
      message: string;
      link?: string;
      mediaUrls?: string[];
      scheduledFor?: Date;
      templateName?: string;
      templateVariables?: Record<string, string>;
      phoneNumberId?: string;
    },
    channelConfig: ChannelConfig,
  ) {
    const phoneNumberId = channelConfig.accountId || contentPayload.phoneNumberId;
    const accessToken = channelConfig.accessToken;

    if (!phoneNumberId) {
      throw new Error('WhatsApp Phone Number ID is required for messaging');
    }

    if (!accessToken) {
      throw new Error('WhatsApp API token is missing or invalid');
    }

    try {
      // Build the message payload
      // If templateName is provided, use template messaging; otherwise use text messaging
      const messagePayload = await this.buildMessagePayload(contentPayload);

      // Get recipient list (from broadcast list or direct number)
      // For now, simplified: could fetch from BroadcastList model if needed
      const recipients = await this.getRecipientPhoneNumbers(channelConfig);

      if (!recipients || recipients.length === 0) {
        throw new Error('No recipient phone numbers found for WhatsApp broadcast');
      }

      // Send to all recipients in the list
      const responses: any[] = [];

      for (const phoneNumber of recipients) {
        try {
          const response = await axios.post(
            `${this.API_BASE_URL}/messages`,
            {
              messaging_product: 'whatsapp',
              to: phoneNumber,
              type: messagePayload.type,
              ...messagePayload.payload,
            },
            {
              headers: {
                Authorization: `Bearer ${accessToken}`,
                'Content-Type': 'application/json',
              },
            },
          );

          responses.push({
            phoneNumber,
            messageId: response.data.messages?.[0]?.id,
            status: response.data.messages?.[0]?.message_status,
          });

          log.info(
            { phoneNumberId, recipient: phoneNumber, messageId: response.data.messages?.[0]?.id },
            '[whatsapp-adapter] Message sent successfully',
          );
        } catch (recipientError: any) {
          log.warn(
            { phoneNumberId, recipient: phoneNumber, error: recipientError.response?.data || recipientError.message },
            '[whatsapp-adapter] Failed to send message to recipient',
          );

          // Continue with next recipient on error (don't fail entire batch)
          responses.push({
            phoneNumber,
            error: recipientError.message,
          });
        }
      }

      // Return aggregated response
      const successCount = responses.filter((r) => r.messageId).length;

      if (successCount === 0) {
        throw new Error(
          `Failed to send WhatsApp messages to any recipients: ${JSON.stringify(responses)}`,
        );
      }

      return {
        externalId: `whatsapp-batch-${Date.now()}`,
        providerResponse: {
          recipientCount: recipients.length,
          successCount,
          responses,
        },
      };
    } catch (error: any) {
      // Handle authentication errors
      if (error.response?.status === 401) {
        log.warn(
          { phoneNumberId, error: error.response?.data },
          '[whatsapp-adapter] WhatsApp authentication failed. Deactivating channel.',
        );

        await prisma.channelConfig.update({
          where: { id: channelConfig.id },
          data: { isActive: false },
        });

        throw new Error(
          'WhatsApp authentication failed: Token has expired or is invalid. Please reconnect your WhatsApp business account.',
        );
      }

      // Handle rate limiting
      if (error.response?.status === 429) {
        log.warn({ phoneNumberId }, '[whatsapp-adapter] Rate limit exceeded. Retrying later.');
        const retryAfter = error.response?.headers['retry-after'] || 60;
        throw new Error(`WhatsApp API rate limit exceeded. Retry after ${retryAfter} seconds.`);
      }

      // Handle other API errors
      log.error(
        { phoneNumberId, error: error.response?.data || error.message },
        '[whatsapp-adapter] Failed to send WhatsApp messages',
      );

      throw new Error(
        `WhatsApp messaging failed: ${error.response?.data?.error?.message || error.message}`,
      );
    }
  }

  /**
   * Get delivery status of a WhatsApp message
   * Status is typically retrieved via webhooks (see Prompt 12)
   */
  async getDeliveryStatus(_externalId: string, _channelConfig: ChannelConfig) {
    // WhatsApp delivery status is typically provided via webhooks
    // This is a placeholder that returns SENT status
    // In production, query a webhook delivery log or cache

    log.debug({ externalId: _externalId }, '[whatsapp-adapter] Fetching delivery status (webhook-based)');

    return {
      status: 'SENT' as const,
      providerResponse: {
        externalId: _externalId,
        note: 'WhatsApp status tracked via webhooks (Prompt 12)',
      },
    };
  }

  /**
   * Handle token expiry by deactivating the channel config
   */
  async handleTokenExpiry(channelConfigId: string) {
    await prisma.channelConfig.update({
      where: { id: channelConfigId },
      data: { isActive: false },
    });

    log.info(
      { channelConfigId },
      '[whatsapp-adapter] Channel config deactivated due to token expiry',
    );
  }

  /**
   * Build the appropriate message payload (text or template)
   */
  private async buildMessagePayload(contentPayload: {
    message: string;
    link?: string;
    templateName?: string;
    templateVariables?: Record<string, string>;
  }): Promise<{ type: string; payload: any }> {
    if (contentPayload.templateName) {
      // Template message (requires pre-approved WhatsApp template)
      return {
        type: 'template',
        payload: {
          template: {
            name: contentPayload.templateName,
            language: { code: 'en' },
            ...(contentPayload.templateVariables && {
              parameters: {
                body: {
                  parameters: Object.values(contentPayload.templateVariables),
                },
              },
            }),
          },
        },
      };
    }

    // Plain text message
    return {
      type: 'text',
      payload: {
        text: {
          preview_url: true, // Enable URL preview
          body: contentPayload.message,
        },
      },
    };
  }

  /**
   * Get recipient phone numbers from the channel config or broadcast list
   * Simplified: could be extended to fetch from BroadcastList model
   */
  private async getRecipientPhoneNumbers(_channelConfig: ChannelConfig): Promise<string[]> {
    // In a real implementation, this would fetch from:
    // 1. A BroadcastList linked to this campaign/content
    // 2. Or from metadata if storing recipient list in the channel config

    // For now, return empty (should be populated via BroadcastList)
    // The actual recipient list would come from the PublishJob's channelOptions or campaign context

    // Placeholder: return a test number if in development
    if (process.env.NODE_ENV === 'development') {
      return ['+919876543210']; // Test number
    }

    // Production: should fetch from broadcast list or similar
    return [];
  }
}
