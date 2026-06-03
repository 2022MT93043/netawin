import { PublishChannel } from '@prisma/client';
import { ChannelAdapter } from './adapters';
import { FacebookAdapter } from './adapters/facebook.adapter';
import { WhatsAppAdapter } from './adapters/whatsapp.adapter';
import { logger } from '../../utils/logger';

class ProviderRegistry {
  private adapters: Map<PublishChannel, ChannelAdapter> = new Map();
  private healthStats: Map<PublishChannel, number> = new Map();
  private readonly FAILURE_THRESHOLD = 3;

  constructor() {
    this.adapters.set('FACEBOOK', new FacebookAdapter());
    this.adapters.set('WHATSAPP', new WhatsAppAdapter());
  }

  getAdapter(channel: PublishChannel): ChannelAdapter {
    const adapter = this.adapters.get(channel);
    if (!adapter) throw new Error(`No adapter implemented for channel: ${channel}`);
    
    const failures = this.healthStats.get(channel) || 0;
    if (failures >= this.FAILURE_THRESHOLD) {
      logger.warn({ channel }, 'Adapter is currently degraded due to consecutive failures');
    }
    
    return adapter;
  }

  recordSuccess(channel: PublishChannel) {
    this.healthStats.set(channel, 0);
  }

  recordFailure(channel: PublishChannel) {
    const current = this.healthStats.get(channel) || 0;
    this.healthStats.set(channel, current + 1);
  }
}

export const registry = new ProviderRegistry();