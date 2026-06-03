/**
 * Channel adapter exports
 * Each adapter implements the ChannelAdapter interface from types/publishing.ts
 */

export { FacebookAdapter } from './facebook.adapter';
export { WhatsAppAdapter } from './whatsapp.adapter';
export { TwitterAdapter } from './twitter.adapter';
export { TelegramAdapter } from './telegram.adapter';

// Re-export adapters that are in the parent directory for now
// These will be moved here in future refactoring
import { EmailAdapter } from '../email.adapter';
import { SmsAdapter } from '../sms.adapter';
import { YouTubeAdapter } from '../youtube.adapter';
import { InstagramAdapter } from '../instagram.adapter';
import { LinkedInAdapter } from '../linkedin.adapter';

export {
  EmailAdapter,
  SmsAdapter,
  YouTubeAdapter,
  InstagramAdapter,
  LinkedInAdapter,
};
