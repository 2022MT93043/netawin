import { PublishChannel as PrismaPublishChannel } from '@prisma/client';

export enum PublishChannel {
  FACEBOOK = 'FACEBOOK',
  INSTAGRAM = 'INSTAGRAM',
  WHATSAPP = 'WHATSAPP',
  TWITTER = 'TWITTER',
  LINKEDIN = 'LINKEDIN',
  TELEGRAM = 'TELEGRAM',
  SMS = 'SMS',
  EMAIL = 'EMAIL',
  YOUTUBE = 'YOUTUBE',
}

// This should match your Prisma schema's ChannelConfig model
export interface ChannelConfig {
  id: string;
  candidateId: string;
  channel: PrismaPublishChannel; // Use Prisma's enum for DB consistency
  accessToken: string | null; // Encrypted in DB, decrypted for use
  refreshToken?: string | null;
  pageId?: string | null; // For Facebook/Instagram
  phoneNumberId?: string | null; // For WhatsApp
  accountId?: string | null;
  accountName?: string | null;
  isActive: boolean;
  lastUsedAt?: Date;
  expiresAt?: Date | null;
  // Add other channel-specific configs as needed
}

// This payload is what the worker receives
export interface PublishJobPayload {
  publishJobId: string;
  channel: PrismaPublishChannel;
  contentId: string;
  candidateId: string;
}

export interface ChannelAdapter {
  readonly channel: PrismaPublishChannel; // Make it readonly
  send(contentPayload: { message: string; link?: string; mediaUrls?: string[]; scheduledFor?: Date; templateName?: string; templateVariables?: Record<string, string>; pageId?: string; phoneNumberId?: string; }, channelConfig: ChannelConfig): Promise<{ externalId: string; externalUrl?: string; providerResponse: any }>;
  getDeliveryStatus(externalId: string, channelConfig: ChannelConfig): Promise<{ status: 'DELIVERED' | 'READ' | 'FAILED' | 'SENT'; providerResponse: any }>;
  // Method to handle token expiry, e.g., marking config inactive and notifying
  handleTokenExpiry(channelConfigId: string): Promise<void>;
}