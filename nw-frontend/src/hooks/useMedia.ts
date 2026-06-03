import { useMutation } from '@tanstack/react-query';
import { toast } from 'sonner';
import { mediaService, type UploadProgressCallback } from '@/services/media.service';

export function useUploadMedia(onProgress?: UploadProgressCallback) {
  return useMutation({
    mutationFn: (file: File) => mediaService.uploadFile(file, onProgress),
    onError: () => toast.error('Upload failed'),
  });
}

export function useUploadMultipleMedia(onProgress?: UploadProgressCallback) {
  return useMutation({
    mutationFn: (files: File[]) => mediaService.uploadMultiple(files, onProgress),
    onError: () => toast.error('Upload failed'),
  });
}

export function useDeleteMedia() {
  return useMutation({
    mutationFn: (id: string) => mediaService.deleteFile(id),
    onSuccess: () => toast.success('File deleted'),
    onError: () => toast.error('Failed to delete file'),
  });
}
