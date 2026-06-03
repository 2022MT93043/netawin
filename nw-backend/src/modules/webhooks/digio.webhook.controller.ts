import { Request, Response, NextFunction } from 'express';
import { AuthService } from '../auth/auth.service';
import { sendSuccess } from '../../utils/response';
import { logger } from '../../utils/logger';

export const DigioWebhookController = {
  async handle(req: Request, res: Response, next: NextFunction) {
    try {
      logger.debug({ body: req.body }, 'Received Digio KYC Webhook');
      
      const result = await AuthService.handleDigioWebhook(req.body);
      
      // Always return 200 to acknowledge receipt to Digio
      sendSuccess(res, result);
    } catch (err) {
      next(err);
    }
  }
};