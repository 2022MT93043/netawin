import type { Request, Response } from 'express';
import { WebhookService } from './webhook.service';
import { logger } from '../../utils/logger';

export const WebhookController = {
  async razorpay(req: Request, res: Response): Promise<void> {
    const signature = (req.headers['x-razorpay-signature'] as string) ?? '';
    const rawBody = req.body instanceof Buffer ? req.body.toString('utf8') : JSON.stringify(req.body);

    const result = await WebhookService.handleRazorpay(rawBody, signature).catch((err) => {
      logger.error({ err }, 'Razorpay webhook error');
      return { verified: true, processed: false };
    });

    if (!result.verified) {
      res.status(401).json({ error: 'Invalid signature' });
      return;
    }
    res.status(200).json({ ok: true });
  },

  async meta(req: Request, res: Response): Promise<void> {
    // Meta GET challenge verification
    if (req.method === 'GET') {
      const mode = req.query['hub.mode'];
      const token = req.query['hub.verify_token'];
      const challenge = req.query['hub.challenge'];
      if (mode === 'subscribe' && token === process.env.META_VERIFY_TOKEN) {
        res.status(200).send(challenge);
        return;
      }
      res.status(403).json({ error: 'Verification failed' });
      return;
    }

    const signature = (req.headers['x-hub-signature-256'] as string) ?? '';
    const rawBody = typeof req.body === 'string' ? req.body : JSON.stringify(req.body);

    const result = await WebhookService.handleMeta(rawBody, signature).catch((err) => {
      logger.error({ err }, 'Meta webhook error');
      return { verified: true, processed: false };
    });

    if (!result.verified) {
      res.status(401).json({ error: 'Invalid signature' });
      return;
    }
    res.status(200).json({ ok: true });
  },

  async whatsapp(req: Request, res: Response): Promise<void> {
    const signature = (req.headers['x-360dialog-signature'] as string) ?? '';
    const rawBody = typeof req.body === 'string' ? req.body : JSON.stringify(req.body);

    const result = await WebhookService.handleWhatsApp(rawBody, signature).catch((err) => {
      logger.error({ err }, 'WhatsApp webhook error');
      return { verified: true, processed: false };
    });

    if (!result.verified) {
      res.status(401).json({ error: 'Invalid signature' });
      return;
    }
    res.status(200).json({ ok: true });
  },

  async sms(req: Request, res: Response): Promise<void> {
    // MSG91 passes a token header or query param for verification
    const token =
      (req.headers['x-auth-token'] as string) ??
      (req.query.token as string) ??
      '';
    const rawBody = typeof req.body === 'string' ? req.body : JSON.stringify(req.body);

    const result = await WebhookService.handleSms(rawBody, token).catch((err) => {
      logger.error({ err }, 'SMS webhook error');
      return { verified: true, processed: false };
    });

    if (!result.verified) {
      res.status(401).json({ error: 'Invalid token' });
      return;
    }
    res.status(200).json({ ok: true });
  },

  async kyc(req: Request, res: Response): Promise<void> {
    const signature =
      (req.headers['x-webhook-signature'] as string) ??
      (req.headers['x-hyperverge-signature'] as string) ??
      '';
    const rawBody = typeof req.body === 'string' ? req.body : JSON.stringify(req.body);

    const result = await WebhookService.handleKyc(rawBody, signature).catch((err) => {
      logger.error({ err }, 'KYC webhook error');
      return { verified: true, processed: false };
    });

    if (!result.verified) {
      res.status(401).json({ error: 'Invalid signature' });
      return;
    }
    res.status(200).json({ ok: true });
  },
};
