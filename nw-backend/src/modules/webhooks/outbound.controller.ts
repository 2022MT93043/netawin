import { Request, Response, NextFunction } from 'express';
import { prisma } from '../../config/database';
import { OutboundWebhookService } from './outbound.service';
import { sendSuccess, sendCreated, sendNoContent } from '../../utils/response';
import { z } from 'zod';
import crypto from 'crypto';

const CreateWebhookSchema = z.object({
  targetUrl: z.string().url(),
  events: z.array(z.string()).min(1),
});

declare global {
  namespace Express {
    interface Request {
      candidateId?: string;
    }
  }
}

export const OutboundWebhookController = {
  async listSubscriptions(req: Request, res: Response, next: NextFunction) {
    try {
      const subs = await prisma.webhookSubscription.findMany({
        where: { candidateId: req.candidateId! },
        orderBy: { createdAt: 'desc' }
      });
      sendSuccess(res, subs);
    } catch (err) { next(err); }
  },

  async createSubscription(req: Request, res: Response, next: NextFunction) {
    try {
      const { targetUrl, events } = CreateWebhookSchema.parse(req.body);
      const sub = await prisma.webhookSubscription.create({
        data: {
          candidateId: req.candidateId!,
          targetUrl,
          events,
          signingSecret: crypto.randomBytes(32).toString('hex'),
          isActive: true
        }
      });
      sendCreated(res, sub);
    } catch (err) { next(err); }
  },

  async deleteSubscription(req: Request, res: Response, next: NextFunction) {
    try {
      await prisma.webhookSubscription.deleteMany({
        where: { id: req.params.id, candidateId: req.candidateId! }
      });
      sendNoContent(res);
    } catch (err) { next(err); }
  },

  async getLogs(req: Request, res: Response, next: NextFunction) {
    try {
      const logs = await prisma.webhookDeliveryLog.findMany({
        where: { 
          webhookSubscriptionId: req.params.id,
          subscription: { candidateId: req.candidateId! }
        },
        orderBy: { createdAt: 'desc' },
        take: 50
      });
      sendSuccess(res, logs);
    } catch (err) { next(err); }
  },

  async replayDlq(req: Request, res: Response, next: NextFunction) {
    try {
      const { dlqKey } = req.body;
      if (!dlqKey.includes(req.params.id)) {
        res.status(403).json({ error: 'Unauthorized DLQ access' });
        return;
      }
      await OutboundWebhookService.replayFromDlq(dlqKey);
      sendSuccess(res, { replayed: true });
    } catch (err) { next(err); }
  }
};
