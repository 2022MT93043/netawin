import axios from 'axios';
import { ChannelAdapter, PublishResult } from './index';
import { prisma } from '../../../config/database';
import { logger } from '../../../utils/logger';

export class FacebookAdapter implements ChannelAdapter {
  async send(payload: any, config: any): Promise<PublishResult> {
    const { content, scheduledTime } = payload;
    const { pageId, accessToken } = config;

    try {
      const response = await axios.post(
        `https://graph.facebook.com/v19.0/${pageId}/feed`,
        {
          message: content.body,
          link: content.mediaUrls?.[0],
          scheduled_publish_time: scheduledTime ? Math.floor(new Date(scheduledTime).getTime() / 1000) : undefined,
          published: !scheduledTime,
        },
        {
          headers: { Authorization: `Bearer ${accessToken}` },
        }
      );

      const externalId = response.data.id;
      return {
        externalId,
        externalUrl: `https://facebook.com/${externalId}`,
        providerResponse: response.data,
      };
    } catch (error: any) {
      if (error.response?.status === 401) {
        logger.error({ pageId }, 'Facebook token expired or invalid. Deactivating channel.');
        await prisma.channelConfig.updateMany({
          where: { provider: 'FACEBOOK', config: { path: ['pageId'], equals: pageId } },
          data: { isActive: false },
        });
      }
      throw error;
    }
  }

  async getDeliveryStatus(externalId: string, config: any): Promise<any> {
    const { accessToken } = config;
    const response = await axios.get(
      `https://graph.facebook.com/v19.0/${externalId}?fields=id,message,created_time,insights.metric(post_impressions_unique,post_engaged_users)`,
      { headers: { Authorization: `Bearer ${accessToken}` } }
    );
    return response.data;
  }
}