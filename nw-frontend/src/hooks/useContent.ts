import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { contentService } from '@/services/content.service';
import { toast } from 'sonner';

export function useContentList(params: any = {}) {
  return useQuery({
    queryKey: ['content', 'list', params],
    queryFn: () => contentService.list(params),
  });
}

export function useContent(id: string) {
  return useQuery({
    queryKey: ['content', 'detail', id],
    queryFn: () => contentService.getById(id),
    enabled: !!id,
  });
}

export function useCreateContent() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: any) => contentService.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['content'] });
    },
  });
}

export function useUpdateContent() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: any }) =>
      contentService.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['content'] });
    },
  });
}

export function useSubmitContentForApproval() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => contentService.submitForApproval(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['content'] });
      toast.success('Content submitted for approval');
    },
    onError: () => {
      toast.error('Failed to submit content');
    },
  });
}

export function useApproveContent() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, comment }: { id: string; comment?: string }) =>
      contentService.reviewContent(id, 'approve', comment),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['content'] });
    },
    onError: () => {
      toast.error('Failed to approve content');
    },
  });
}

export function useRejectContent() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, comment }: { id: string; comment?: string }) =>
      contentService.reviewContent(id, 'reject', comment),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['content'] });
    },
    onError: () => {
      toast.error('Failed to reject content');
    },
  });
}

export function useDeleteContent() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => contentService.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['content'] });
      toast.success('Content deleted');
    },
    onError: () => {
      toast.error('Failed to delete content');
    },
  });
}

export function useAiGenerate() {
  return useMutation({
    mutationFn: (data: any) => contentService.generateAiContent(data),
    onError: () => {
      toast.error('Failed to generate content');
    },
  });
}