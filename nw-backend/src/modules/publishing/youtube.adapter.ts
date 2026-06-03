import axios from 'axios';
import { ChannelAdapter, ChannelConfig } from '../../types/publishing';
import { PublishChannel as PrismaPublishChannel } from '@prisma/client';
import prisma from '../../lib/prisma';

export class YouTubeAdapter implements ChannelAdapter {
  readonly channel = PrismaPublishChannel.YOUTUBE;

  async send(
    contentPayload: { message: string; mediaUrls?: string[] },
    channelConfig: ChannelConfig
  ) {
    const accessToken = channelConfig.accessToken;
    
    if (!contentPayload.mediaUrls || contentPayload.mediaUrls.length === 0) {
      throw new Error('Video URL is required for YouTube publishing');
    }

    // Metadata upload for YouTube Video
    // Note: A full implementation for video binary upload usually involves a resumable upload flow
    const response = await axios.post(
      'https://www.googleapis.com/youtube/v3/videos?part=snippet,status',
      {
        snippet: {
          title: contentPayload.message.substring(0, 100), // YouTube title limit
          description: contentPayload.message,
          categoryId: '25', // 'News & Politics' category
        },
        status: {
          privacyStatus: 'public',
          selfDeclaredMadeForKids: false,
        },
      },
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
      }
    );

    return {
      externalId: response.data.id,
      externalUrl: `https://www.youtube.com/watch?v=${response.data.id}`,
      providerResponse: response.data,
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