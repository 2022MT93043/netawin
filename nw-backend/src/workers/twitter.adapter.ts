import axios from 'axios';
import { ChannelAdapter, ChannelConfig } from '../types/publishing';
import { PublishChannel as PrismaPublishChannel } from '@prisma/client';
import prisma from '../lib/prisma';

export class TwitterAdapter implements ChannelAdapter {
  readonly channel = PrismaPublishChannel.TWITTER;

  async send(
    contentPayload: { message: string },
    channelConfig: ChannelConfig
  ) {
    const accessToken = channelConfig.accessToken;

    const response = await axios.post(
      'https://api.twitter.org/2/tweets',
      { text: contentPayload.message },
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
      }
    );

    const externalId = response.data.data.id;
    return {
      externalId,
      externalUrl: `https://twitter.com/i/web/status/${externalId}`,
      providerResponse: response.data,
    };
  }

  async getDeliveryStatus(_externalId: string, _channelConfig: ChannelConfig) {
    // Twitter API v2 does not provide delivery status for standard tweets
    return { status: 'SENT' as const, providerResponse: {} };
  }

  async handleTokenExpiry(channelConfigId: string) {
    await prisma.channelConfig.update({
      where: { id: channelConfigId },
      data: { isActive: false }
    });
  }
}