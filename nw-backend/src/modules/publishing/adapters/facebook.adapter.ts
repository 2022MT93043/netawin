import axios from 'axios';
import { ChannelAdapter, ChannelConfig } from '../../../types/publishing';
import { PublishChannel as PrismaPublishChannel } from '@prisma/client';
import { prisma } from '../../../config/database';
import { createLogger } from '../../../utils/logger';

const log = createLogger('facebook-adapter');

export class FacebookAdapter implements ChannelAdapter {
  readonly channel = PrismaPublishChannel.FACEBOOK;

  /**
   * Send a post to a Facebook page using Meta Graph API v19.0
   * Supports immediate publishing or scheduling for later
   */
  async send(
    contentPayload: {
      message: string;
      link?: string;
      mediaUrls?: string[];
      scheduledFor?: Date;
      templateName?: string;
      templateVariables?: Record<string, string>;
      pageId?: string;
    },
    channelConfig: ChannelConfig,
  ) {
    const pageId = channelConfig.accountId || contentPayload.pageId;
    const accessToken = channelConfig.accessToken;

    if (!pageId) {
      throw new Error('Facebook Page ID is required for publishing');
    }

    if (!accessToken) {
      throw new Error('Facebook access token is missing or invalid');
    }

    try {
      // Construct the Meta Graph API payload
      const payload: Record<string, any> = {
        message: contentPayload.message,
      };

      // Add link if available (for link attachments)
      if (contentPayload.link) {
        payload.link = contentPayload.link;
      }

      // If media URLs provided, use the first one as image/video (simplified)
      if (contentPayload.mediaUrls && contentPayload.mediaUrls.length > 0) {
        // Determine media type (simplified: assume first URL is image)
        payload.picture = contentPayload.mediaUrls[0];
      }

      // Handle scheduling: convert to Unix timestamp if scheduledFor is in the future
      if (contentPayload.scheduledFor) {
        const scheduledTime = Math.floor(contentPayload.scheduledFor.getTime() / 1000);
        const now = Math.floor(Date.now() / 1000);

        if (scheduledTime > now) {
          // Scheduled publish — use scheduled_publish_time
          payload.scheduled_publish_time = scheduledTime;
        } else {
          // Past time — publish immediately
          payload.published = true;
        }
      } else {
        // No time specified — publish immediately
        payload.published = true;
      }

      // Make the request to Meta Graph API
      const response = await axios.post(
        `https://graph.facebook.com/v19.0/${pageId}/feed`,
        payload,
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
            'Content-Type': 'application/json',
          },
          params: {
            access_token: accessToken, // Also include as query param for reliability
          },
        },
      );

      const externalId = response.data.id;

      log.info(
        { pageId, externalId, scheduled: !!contentPayload.scheduledFor },
        '[facebook-adapter] Post published successfully',
      );

      return {
        externalId,
        externalUrl: `https://facebook.com/${externalId}`,
        providerResponse: response.data,
      };
    } catch (error: any) {
      // Handle token expiry (401 Unauthorized)
      if (error.response?.status === 401) {
        log.warn(
          { pageId, error: error.response?.data },
          '[facebook-adapter] Facebook token expired or invalid. Deactivating channel.',
        );

        // Mark the channel config as inactive
        await prisma.channelConfig.update({
          where: { id: channelConfig.id },
          data: { isActive: false },
        });

        // Notify candidate via system notification (optional)
        // Could trigger an async task to notify the candidate about token refresh needed

        throw new Error(
          'Facebook authentication failed: Token has expired or is invalid. Please reconnect your Facebook page.',
        );
      }

      // Handle rate limiting (429 Too Many Requests)
      if (error.response?.status === 429) {
        log.warn({ pageId }, '[facebook-adapter] Rate limit exceeded. Retrying later.');
        const retryAfter = error.response?.headers['retry-after'] || 60;
        throw new Error(`Facebook API rate limit exceeded. Retry after ${retryAfter} seconds.`);
      }

      // Handle other API errors
      log.error(
        { pageId, error: error.response?.data || error.message },
        '[facebook-adapter] Failed to publish to Facebook',
      );

      throw new Error(
        `Facebook publishing failed: ${error.response?.data?.error?.message || error.message}`,
      );
    }
  }

  /**
   * Get delivery status and engagement metrics for a published post
   */
  async getDeliveryStatus(externalId: string, channelConfig: ChannelConfig) {
    const accessToken = channelConfig.accessToken;

    if (!accessToken) {
      throw new Error('Facebook access token is missing');
    }

    try {
      // Fetch post data with insights/engagement metrics
      const response = await axios.get(
        `https://graph.facebook.com/v19.0/${externalId}`,
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
          params: {
            access_token: accessToken,
            fields: 'id,message,created_time,status_published,insights.metric(post_impressions_unique,post_engaged_users,post_reactions_by_type_total)',
          },
        },
      );

      const post = response.data;

      return {
        status: post.status_published ? ('DELIVERED' as const) : ('SENT' as const),
        providerResponse: {
          id: post.id,
          message: post.message,
          createdTime: post.created_time,
          statusPublished: post.status_published,
          insights: post.insights,
        },
      };
    } catch (error: any) {
      log.warn(
        { externalId, error: error.response?.data || error.message },
        '[facebook-adapter] Failed to fetch delivery status',
      );

      return {
        status: 'SENT' as const,
        providerResponse: { error: error.message },
      };
    }
  }

  /**
   * Handle token expiry by deactivating the channel config
   */
  async handleTokenExpiry(channelConfigId: string) {
    await prisma.channelConfig.update({
      where: { id: channelConfigId },
      data: { isActive: false },
    });

    log.info({ channelConfigId }, '[facebook-adapter] Channel config deactivated due to token expiry');
  }
}
