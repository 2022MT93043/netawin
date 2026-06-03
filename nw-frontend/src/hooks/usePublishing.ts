import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import {
  publishingService,
  type CreatePublishJobDto,
  type PublishJobListQuery,
  type CreateBroadcastListDto,
} from '@/services/publishing.service';
import { keys } from '@/lib/queryKeys';
import { STALE } from '@/lib/queryClient';
import type { PublishChannel, PublishJob } from '@/types';

export function usePublishJobs(params: PublishJobListQuery = {}) {
  return useQuery({
    queryKey: keys.publishing.list(params),
    queryFn: () => publishingService.listJobs(params),
    staleTime: STALE.SHORT,
  });
}

export function usePublishJob(id: string) {
  return useQuery({
    queryKey: keys.publishing.detail(id),
    queryFn: () => publishingService.getJobById(id),
    enabled: Boolean(id),
  });
}

export function useChannelConnections() {
  return useQuery({
    queryKey: keys.publishing.channels(),
    queryFn: () => publishingService.getChannelConnections(),
    staleTime: STALE.MEDIUM,
  });
}

export function useChannelStatus(channel?: string) {
  return useQuery({
    queryKey: [...keys.publishing.all, 'channel-status', channel] as const,
    queryFn: () => publishingService.getChannelStatus(channel),
    enabled: Boolean(channel),
    staleTime: STALE.SHORT,
  });
}

export function useSchedulePublish() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: CreatePublishJobDto) => publishingService.schedulePublish(data),
    onSuccess: (jobs) => {
      qc.invalidateQueries({ queryKey: keys.publishing.all });
      toast.success(`Scheduled for ${jobs.length} channel(s)`);
    },
    onError: () => toast.error('Failed to schedule publish'),
  });
}

export function usePublishNow() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: CreatePublishJobDto) => publishingService.publishNow(data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: keys.publishing.all });
      toast.success('Published successfully');
    },
    onError: () => toast.error('Failed to publish'),
  });
}

export function useCancelPublishJob() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (jobId: string) => publishingService.cancelJob(jobId),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: keys.publishing.all });
      toast.success('Job cancelled');
    },
    onError: () => toast.error('Failed to cancel job'),
  });
}

export function useRetryPublishJob() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ job, scheduledAt }: { job: PublishJob; scheduledAt: string }) => {
      await publishingService.cancelJob(job.id);
      return publishingService.schedulePublish({
        contentId: job.contentId,
        channels: [job.channel] as PublishChannel[],
        scheduledAt,
      });
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: keys.publishing.all });
      toast.success('Job re-queued');
    },
    onError: () => toast.error('Failed to retry job'),
  });
}

export function useConnectChannel() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ channel, accessToken }: { channel: PublishChannel; accessToken: string }) =>
      publishingService.connectChannel(channel, accessToken),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: keys.publishing.channels() });
      toast.success('Channel connected');
    },
    onError: () => toast.error('Failed to connect channel'),
  });
}

export function useDisconnectChannel() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (channel: PublishChannel) => publishingService.disconnectChannel(channel),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: keys.publishing.channels() });
      toast.success('Channel disconnected');
    },
    onError: () => toast.error('Failed to disconnect channel'),
  });
}

export function useBroadcastLists() {
  return useQuery({
    queryKey: [...keys.publishing.all, 'broadcast-lists'] as const,
    queryFn: () => publishingService.listBroadcastLists(),
    staleTime: STALE.MEDIUM,
  });
}

export function useCreateBroadcastList() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: CreateBroadcastListDto) => publishingService.createBroadcastList(data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: [...keys.publishing.all, 'broadcast-lists'] });
      toast.success('Broadcast list created');
    },
    onError: () => toast.error('Failed to create broadcast list'),
  });
}

export function useDeleteBroadcastList() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => publishingService.deleteBroadcastList(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: [...keys.publishing.all, 'broadcast-lists'] });
      toast.success('Broadcast list deleted');
    },
    onError: () => toast.error('Failed to delete broadcast list'),
  });
}
