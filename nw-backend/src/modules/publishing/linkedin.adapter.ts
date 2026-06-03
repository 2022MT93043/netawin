import axios from 'axios';
import { ChannelAdapter, ChannelConfig } from '../../types/publishing';
import { PublishChannel as PrismaPublishChannel } from '@prisma/client';
import prisma from '../../lib/prisma';

export class LinkedInAdapter implements ChannelAdapter {
  readonly channel = PrismaPublishChannel.LINKEDIN;

  async send(
    contentPayload: { message: string; link?: string },
    channelConfig: ChannelConfig
  ) {
    const accessToken = channelConfig.accessToken;
    const personId = channelConfig.pageId; // LinkedIn URN (e.g., urn:li:person:abc)

    if (!personId) throw new Error('LinkedIn URN (pageId) is required');

    const response = await axios.post(
      'https://api.linkedin.com/v2/ugcPosts',
      {
        author: personId,
        lifecycleState: 'PUBLISHED',
        specificContent: {
          'com.linkedin.ugc.ShareContent': {
            shareCommentary: { text: contentPayload.message },
            shareMediaCategory: contentPayload.link ? 'ARTICLE' : 'NONE',
            media: contentPayload.link ? [{
              status: 'READY',
              originalUrl: contentPayload.link,
            }] : undefined,
          }
        },
        visibility: { 'com.linkedin.ugc.MemberNetworkVisibility': 'PUBLIC' }
      },
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'X-Restli-Protocol-Version': '2.0.0',
        },
      }
    );

    const externalId = response.headers['x-restli-id'];
    return {
      externalId,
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