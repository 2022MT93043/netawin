import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { pressService } from '@/services/press.service';
import { toast } from 'sonner';

const KEYS = {
  releases: ['press', 'releases'] as const,
  clippings: ['press', 'clippings'] as const,
} as const;

export function usePressReleases(params: any = {}, options: { enabled?: boolean } = {}) {
  return useQuery({
    queryKey: [...KEYS.releases, params],
    queryFn: () => pressService.listReleases(params),
    enabled: options.enabled ?? true,
  });
}

export function usePressRelease(id?: string) {
  return useQuery({
    queryKey: [...KEYS.releases, id],
    queryFn: () => pressService.getRelease(id!),
    enabled: Boolean(id),
  });
}

export function useCreatePressRelease() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: any) => pressService.createRelease(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: KEYS.releases });
      toast.success('Press release created successfully');
    },
    onError: () => {
      toast.error('Failed to create press release');
    }
  });
}

export function useUpdatePressRelease() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: any }) =>
      pressService.updateRelease(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: KEYS.releases });
      toast.success('Press release updated successfully');
    },
    onError: () => {
      toast.error('Failed to update press release');
    }
  });
}

export function useDeletePressRelease() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => pressService.deleteRelease(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: KEYS.releases });
      toast.success('Press release deleted');
    },
    onError: () => {
      toast.error('Failed to delete press release');
    }
  });
}

export function usePublishPressRelease() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => pressService.publishRelease(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: KEYS.releases });
      toast.success('Press release published successfully');
    },
    onError: () => {
      toast.error('Failed to publish press release');
    }
  });
}

export function usePressClippings(params: any = {}) {
  return useQuery({
    queryKey: [...KEYS.clippings, params],
    queryFn: () => pressService.listClippings(params),
  });
}

export function useCreatePressClipping() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: any) => pressService.createClipping(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: KEYS.clippings });
      toast.success('Media clipping added successfully');
    },
    onError: () => {
      toast.error('Failed to add media clipping');
    }
  });
}

export function useDeletePressClipping() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => pressService.deleteClipping(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: KEYS.clippings });
      toast.success('Media clipping deleted');
    },
    onError: () => {
      toast.error('Failed to delete media clipping');
    }
  });
}