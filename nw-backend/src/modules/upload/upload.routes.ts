import { Router } from 'express';
import { UploadController } from './upload.controller';
import { authenticate } from '../../middleware/auth';
import { enforceTenancy } from '../../middleware/tenancy';

const router = Router();
router.use(authenticate, enforceTenancy);

// POST /api/v1/upload/signed-url — get a pre-signed URL to upload directly to Supabase Storage
router.post('/signed-url', UploadController.signedUrl);

// GET /api/v1/upload/public-url?path=... — resolve a storage path to its public URL
router.get('/public-url', UploadController.publicUrl);

export default router;
