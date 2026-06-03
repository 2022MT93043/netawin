import type { RequestHandler } from 'express';
import type { AnyZodObject } from 'zod';

export function validateBody(schema: AnyZodObject): RequestHandler {
  return (req, res, next) => {
    try {
      req.body = schema.parse(req.body);
      next();
    } catch (err: any) {
      return res.status(400).json({ error: 'Invalid request body', issues: err?.errors ?? err?.message });
    }
  };
}
