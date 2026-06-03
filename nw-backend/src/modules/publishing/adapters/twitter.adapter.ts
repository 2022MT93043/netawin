import { ChannelAdapter, ChannelConfig } from '../../../types/publishing';
import { PublishChannel as PrismaPublishChannel } from '@prisma/client';
import { prisma } from '../../../config/database';
import { createLogger } from '../../../utils/logger';

const log = createLogger('twitter-adapter');

export class TwitterAdapter implements ChannelAdapter {
  readonly channel = PrismaPublishChannel.TWITTER;

  async send(
    _contentPayload: { message: string; link?: string; mediaUrls?: string[] },
    channelConfig: ChannelConfig,
  ): Promise<{ externalId: string; externalUrl?: string; providerResponse: any }> {
    const accessToken = channelConfig.accessToken;

    if (!accessToken) {
      throw new Error('Twitter API token is missing');
    }

    // Placeholder implementation - not yet implemented
    log.warn('[twitter-adapter] Twitter adapter is not fully implemented');

    const error = new Error(
      'Twitter publishing is not yet implemented. Please use Facebook or WhatsApp channels.',
    );
    throw error;
  }
  

  async getDeliveryStatus(_externalId: string, _channelConfig: ChannelConfig) {
    return {
      status: 'SENT' as const,
      providerResponse: { note: 'Twitter adapter not implemented' },
    };
  }

  async handleTokenExpiry(channelConfigId: string) {
    await prisma.channelConfig.update({
      where: { id: channelConfigId },
      data: { isActive: false },
    });
  }
}
