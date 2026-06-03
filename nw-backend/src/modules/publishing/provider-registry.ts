import { ChannelAdapter } from '../../types/publishing';
import { FacebookAdapter, WhatsAppAdapter, TelegramAdapter } from './adapters';
import { YouTubeAdapter } from './youtube.adapter';
import { InstagramAdapter } from './instagram.adapter';
import { LinkedInAdapter } from './linkedin.adapter';
import { EmailAdapter } from './email.adapter';
import { SmsAdapter } from './sms.adapter';
import { logger } from '../../utils/logger';
import { PublishChannel as PrismaPublishChannel } from '@prisma/client';

interface AdapterEntry {
  adapter: ChannelAdapter;
  failureCount: number;
  lastFailureAt: Date | null;
}

class ProviderRegistry {
  private adapters: Map<PrismaPublishChannel, AdapterEntry> = new Map();
  private readonly MAX_FAILURES = 3;
  private readonly FAILURE_COOLDOWN_MS = 5 * 60 * 1000; // 5 minutes

  constructor() {
    this.registerAdapter(new FacebookAdapter());
    this.registerAdapter(new WhatsAppAdapter());
    this.registerAdapter(new TelegramAdapter());
    // this.registerAdapter(new TwitterAdapter()); // TODO: Implement Twitter adapter fully
    this.registerAdapter(new YouTubeAdapter());
    this.registerAdapter(new InstagramAdapter());
    this.registerAdapter(new LinkedInAdapter());
    this.registerAdapter(new EmailAdapter());
    this.registerAdapter(new SmsAdapter());
    // Register other adapters here as they are implemented
  }

  private registerAdapter(adapter: ChannelAdapter) {
    this.adapters.set(adapter.channel, {
      adapter,
      failureCount: 0,
      lastFailureAt: null,
    });
    logger.info(`Registered publishing adapter for channel: ${adapter.channel}`);
  }

  public getAdapter(channel: PrismaPublishChannel): ChannelAdapter {
    const entry = this.adapters.get(channel);
    if (!entry) {
      throw new Error(`No adapter registered for channel: ${channel}`);
    }

    // Health check logic: if adapter has failed too many times recently, mark it temporarily unavailable
    if (entry.failureCount >= this.MAX_FAILURES) {
      if (entry.lastFailureAt && (Date.now() - entry.lastFailureAt.getTime() < this.FAILURE_COOLDOWN_MS)) {
        logger.warn(`Adapter for ${channel} is unhealthy due to too many recent failures.`);
        throw new Error(`Adapter for ${channel} is temporarily unavailable. Please try again later.`);
      } else {
        // Cooldown period passed, reset failure count and allow a new attempt
        logger.info(`Cooldown period passed for ${channel} adapter. Resetting failure count.`);
        entry.failureCount = 0;
        entry.lastFailureAt = null;
      }
    }

    return entry.adapter;
  }

  public recordFailure(channel: PrismaPublishChannel): void {
    const entry = this.adapters.get(channel);
    if (entry) {
      entry.failureCount++;
      entry.lastFailureAt = new Date();
      logger.warn(`Recorded failure for ${channel} adapter. Total failures: ${entry.failureCount}`);
    }
  }

  public recordSuccess(channel: PrismaPublishChannel): void {
    const entry = this.adapters.get(channel);
    if (entry && entry.failureCount > 0) {
      logger.info(`Recorded success for ${channel} adapter. Resetting failure count.`);
      entry.failureCount = 0;
      entry.lastFailureAt = null;
    }
  }
}

export const providerRegistry = new ProviderRegistry();