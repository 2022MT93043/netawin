import { apiClient, extractData } from './api';

export type MediaType = 'image' | 'video' | 'audio' | 'document';

export interface UploadedMedia {
  id: string;
  url: string;
  thumbnailUrl?: string;
  filename: string;
  mimeType: string;
  sizeBytes: number;
  mediaType: MediaType;
  uploadedAt: string;
}

export interface UploadProgressCallback {
  (percent: number): void;
}

export const mediaService = {
  async uploadFile(file: File, onProgress?: UploadProgressCallback): Promise<UploadedMedia> {
    const form = new FormData();
    form.append('file', file);

    const res = await apiClient.post('/media/upload', form, {
      headers: { 'Content-Type': 'multipart/form-data' },
      onUploadProgress: onProgress
        ? (e) => {
            const percent = e.total ? Math.round((e.loaded * 100) / e.total) : 0;
            onProgress(percent);
          }
        : undefined,
    });
    return extractData(res);
  },

  async uploadMultiple(
    files: File[],
    onProgress?: UploadProgressCallback,
  ): Promise<UploadedMedia[]> {
    const form = new FormData();
    files.forEach((f) => form.append('files', f));

    const res = await apiClient.post('/media/upload-multiple', form, {
      headers: { 'Content-Type': 'multipart/form-data' },
      onUploadProgress: onProgress
        ? (e) => {
            const percent = e.total ? Math.round((e.loaded * 100) / e.total) : 0;
            onProgress(percent);
          }
        : undefined,
    });
    return extractData(res);
  },

  async deleteFile(id: string): Promise<void> {
    await apiClient.delete(`/media/${id}`);
  },
};
