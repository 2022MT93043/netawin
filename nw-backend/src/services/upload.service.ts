import crypto from 'node:crypto';
import { supabaseAdmin } from '../config/supabase';
import { ValidationError } from '../utils/errors';

const BUCKET = 'netawin-media';
const ALLOWED_IMAGE_TYPES = ['jpg', 'jpeg', 'png', 'webp', 'gif', 'svg'];
const ALLOWED_DOC_TYPES = ['pdf', 'doc', 'docx', 'xls', 'xlsx', 'ppt', 'pptx', 'txt'];
const ALLOWED_VIDEO_TYPES = ['mp4', 'webm', 'mov', 'avi'];
const ALLOWED_AUDIO_TYPES = ['mp3', 'wav', 'ogg', 'm4a'];

const FOLDER_EXTENSIONS: Record<UploadFolder, string[]> = {
  avatars: ALLOWED_IMAGE_TYPES,
  thumbnails: ALLOWED_IMAGE_TYPES,
  media: [...ALLOWED_IMAGE_TYPES, ...ALLOWED_VIDEO_TYPES, ...ALLOWED_AUDIO_TYPES],
  documents: ALLOWED_DOC_TYPES,
};

export type UploadFolder = 'avatars' | 'media' | 'documents' | 'thumbnails';

export const UploadService = {
  async createSignedUploadUrl(
    candidateId: string,
    folder: UploadFolder,
    filename: string,
  ): Promise<{ signedUrl: string; path: string; publicUrl: string; token: string }> {
    // Strip any path separators to prevent traversal, then take the last segment only
    const basename = filename.replace(/[/\\]/g, '_').split('.').pop()?.toLowerCase() ?? '';
    // Reject filenames with no extension, or extensions longer than 5 chars (not a real ext)
    if (!basename || basename.length > 5 || !/^[a-z0-9]+$/.test(basename)) {
      throw new ValidationError('Invalid or missing file extension');
    }
    const ext = basename;

    if (!FOLDER_EXTENSIONS[folder].includes(ext)) {
      throw new ValidationError(
        `File type .${ext} is not allowed in folder '${folder}'. Allowed: ${FOLDER_EXTENSIONS[folder].join(', ')}`,
      );
    }

    // Use crypto-random suffix to prevent filename guessing
    const rand = crypto.randomBytes(6).toString('hex');
    const path = `${candidateId}/${folder}/${Date.now()}_${rand}.${ext}`;

    const { data, error } = await supabaseAdmin.storage.from(BUCKET).createSignedUploadUrl(path);

    if (error || !data) {
      throw new Error(`Supabase Storage error: ${error?.message ?? 'Unknown'}`);
    }

    const { data: pub } = supabaseAdmin.storage.from(BUCKET).getPublicUrl(path);

    return {
      signedUrl: data.signedUrl,
      token: data.token,
      path,
      publicUrl: pub.publicUrl,
    };
  },

  getPublicUrl(path: string): string {
    const { data } = supabaseAdmin.storage.from(BUCKET).getPublicUrl(path);
    return data.publicUrl;
  },
};
