import axios from 'axios';
import { ChannelAdapter, ChannelConfig } from '../../types/publishing';
import { PublishChannel as PrismaPublishChannel } from '@prisma/client';
import prisma from '../../lib/prisma';

export class InstagramAdapter implements ChannelAdapter {
  readonly channel = PrismaPublishChannel.INSTAGRAM;

  async send(
    contentPayload: { message: string; mediaUrls?: string[] },
    channelConfig: ChannelConfig
  ) {
    const accessToken = channelConfig.accessToken;
    const igUserId = channelConfig.pageId; // Instagram Business Account ID

    if (!igUserId) throw new Error('Instagram Business Account ID (pageId) is required');
    if (!contentPayload.mediaUrls || contentPayload.mediaUrls.length === 0) {
      throw new Error('At least one media URL is required for Instagram publishing');
    }

    // 1. Create Media Container
    // The API distinguishes between IMAGE and VIDEO (reel/post)
    const isVideo = contentPayload.mediaUrls[0].toLowerCase().endsWith('.mp4');
    
    const containerResponse = await axios.post(
      `https://graph.facebook.com/v19.0/${igUserId}/media`,
      {
        [isVideo ? 'video_url' : 'image_url']: contentPayload.mediaUrls[0],
        caption: contentPayload.message,
        media_type: isVideo ? 'VIDEO' : 'IMAGE',
        access_token: accessToken,
      }
    );

    const creationId = containerResponse.data.id;

    // 2. Publish Container
    const publishResponse = await axios.post(
      `https://graph.facebook.com/v19.0/${igUserId}/media_publish`,
      {
        creation_id: creationId,
        access_token: accessToken,
      }
    );

    return {
      externalId: publishResponse.data.id,
      providerResponse: publishResponse.data,
    };
  }

  async getDeliveryStatus(_externalId: string, _channelConfig: ChannelConfig) {
    return { status: 'SENT' as const, providerResponse: {} };
  }

  async handleTokenExpiry(channelConfigId: string) {
    await prisma.channelConfig.update({
      where: { id: channelConfigId },
      data: { isActive: false }
    });
  }
}