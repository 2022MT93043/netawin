import axios from 'axios';
import { ChannelAdapter, PublishResult } from './index';
import { logger } from '../../../utils/logger';

export class WhatsAppAdapter implements ChannelAdapter {
  async send(payload: any, config: any): Promise<PublishResult> {
    const { content, broadcastList } = payload;
    const { apiKey, baseUrl } = config;

    // Note: This implementation assumes the template is pre-registered as per DLT/WhatsApp requirements
    try {
      // For a broadcast list, the worker or adapter would typically iterate or use a batch API
      // Placeholder for single recipient or batch logic
      const response = await axios.post(
        `${baseUrl}/v1/messages`,
        {
          to: broadcastList?.phoneNumbers?.[0] || 'VOTER_MOBILE',
          type: 'template',
          template: {
            name: content.title, // Maps to registered template name
            language: { code: content.language || 'en' },
            components: content.components || [],
          },
        },
        {
          headers: { 
            'D360-Api-Key': apiKey,
            'Content-Type': 'application/json' 
          },
        }
      );

      return {
        externalId: response.data.messages?.[0]?.id || 'WA_BATCH',
        providerResponse: response.data,
      };
    } catch (error: any) {
      logger.error({ error: error.response?.data }, 'WhatsApp broadcast failed');
      throw error;
    }
  }
}