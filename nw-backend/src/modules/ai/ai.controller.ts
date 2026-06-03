import type { Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { aiService } from './ai.service';
import { sendSuccess } from '../../utils/response';
import { ForbiddenError } from '../../utils/errors';

const GenerateContentSchema = z.object({
  topic: z.string().min(5),
  tone: z.string(),
  language: z.string(),
  count: z.number().int().min(1).max(5).default(3),
});

const SpeechSchema = z.object({
  audience: z.string().min(2).max(200),
  occasion: z.string().min(2).max(200),
  localIssues: z.array(z.string().min(1)).min(1).max(10),
  language: z.string().min(2).max(20),
  durationMinutes: z.number().int().min(1).max(30),
});

const RewriteSchema = z.object({
  originalText: z.string().min(10).max(5000),
  tone: z.enum(['formal', 'emotional', 'simple', 'assertive']),
  language: z.string().min(2).max(20),
});

const ImageSchema = z.object({
  prompt: z.string().min(5).max(500),
  candidateName: z.string().min(1).max(200),
  occasion: z.string().max(200).optional(),
  style: z.enum(['poster', 'banner', 'story']),
});

function startStream(res: Response) {
  res.setHeader('Content-Type', 'text/plain; charset=utf-8');
  res.setHeader('X-Accel-Buffering', 'no');
  res.setHeader('Cache-Control', 'no-cache');
  res.flushHeaders();
}

export const AiController = {
  async generateContent(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const dto = GenerateContentSchema.parse(req.body);
      const result = await aiService.generateContent({
        ...dto,
        candidateId: req.user!.candidateId,
        userId: req.user!.sub,
      });
      sendSuccess(res, result);
    } catch (err) {
      if (err instanceof ForbiddenError) {
        res.status(403).json({ success: false, error: err.message, code: err.code || 'FORBIDDEN' });
      } else {
        next(err);
      }
    }
  },

  async generateSpeech(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const dto = SpeechSchema.parse(req.body);
      // Credit check + LLM setup happen before headers are flushed
      const generator = await aiService.generateSpeech({
        ...dto,
        candidateId: req.user!.candidateId,
        userId: req.user!.sub,
      });

      startStream(res);
      for await (const chunk of generator) {
        res.write(chunk);
      }
      res.end();
    } catch (err) {
      if (!res.headersSent) {
        if (err instanceof ForbiddenError) {
          res.status(403).json({ success: false, error: err.message, code: 'FORBIDDEN' });
        } else next(err);
      }
      else res.end();
    }
  },

  async rewriteText(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const dto = RewriteSchema.parse(req.body);
      const generator = await aiService.rewriteText({
        ...dto,
        candidateId: req.user!.candidateId,
        userId: req.user!.sub,
      });

      startStream(res);
      for await (const chunk of generator) {
        res.write(chunk);
      }
      res.end();
    } catch (err) {
      if (!res.headersSent) {
        if (err instanceof ForbiddenError) {
          res.status(403).json({ success: false, error: err.message, code: 'FORBIDDEN' });
        } else next(err);
      }
      else res.end();
    }
  },

  async generateImage(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const dto = ImageSchema.parse(req.body);
      const result = await aiService.generateImage({
        ...dto,
        candidateId: req.user!.candidateId,
        userId: req.user!.sub,
      });
      sendSuccess(res, result);
    } catch (err) {
      if (err instanceof ForbiddenError) {
        res.status(403).json({ success: false, error: err.message, code: 'FORBIDDEN' });
      } else {
        next(err);
      }
    }
  },
};

// Legacy named export kept for backward compat with existing route
export const generateContent = AiController.generateContent;
