import type { Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { UploadService, type UploadFolder } from '../../services/upload.service';
import { sendSuccess } from '../../utils/response';

const SignedUrlSchema = z.object({
  folder: z.enum(['avatars', 'media', 'documents', 'thumbnails']),
  filename: z.string().min(1).max(255),
});

export const UploadController = {
  async signedUrl(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { folder, filename } = SignedUrlSchema.parse(req.body);
      const result = await UploadService.createSignedUploadUrl(
        req.tenantId!,
        folder as UploadFolder,
        filename,
      );
      sendSuccess(res, result);
    } catch (err) {
      next(err);
    }
  },

  async publicUrl(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { path } = z.object({ path: z.string().min(1) }).parse(req.query);
      const url = UploadService.getPublicUrl(path);
      sendSuccess(res, { publicUrl: url });
    } catch (err) {
      next(err);
    }
  },
};
