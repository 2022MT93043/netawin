import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { campaignService, type CampaignListQuery } from '@/services/campaign.service';
import type { Campaign, CreateCampaignDto, CalendarEvent, AgentTask } from '@/types';
import { keys } from '@/lib/queryKeys';
import { STALE } from '@/lib/queryClient';

export function useCampaigns(params: CampaignListQuery = {}) {
  return useQuery({
    queryKey: keys.campaigns.list(params),
    queryFn: () => campaignService.list(params),
    staleTime: STALE.MEDIUM,
  });
}

export function useCampaign(id: string) {
  return useQuery({
    queryKey: keys.campaigns.detail(id),
    queryFn: () => campaignService.get(id),
    enabled: Boolean(id),
  });
}

export function useCampaignEvents(campaignId: string, month?: number, year?: number) {
  return useQuery({
    queryKey: [keys.campaigns.detail(campaignId), 'events', month, year],
    queryFn: () => campaignService.listEvents(campaignId, { month, year }),
    enabled: Boolean(campaignId),
    staleTime: STALE.MEDIUM,
  });
}

export function useCreateCampaignEvent() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ campaignId, data }: { campaignId: string; data: any }) =>
      campaignService.createEvent(campaignId, data),
    onSuccess: (_data, { campaignId }) => {
      qc.invalidateQueries({ queryKey: [keys.campaigns.detail(campaignId), 'events'] });
      toast.success('Event created');
    },
    onError: () => toast.error('Failed to create event'),
  });
}

export function useUpdateCampaignEvent() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      campaignId,
      eventId,
      data,
    }: {
      campaignId: string;
      eventId: string;
      data: any;
    }) => campaignService.updateEvent(campaignId, eventId, data),
    onSuccess: (_data, { campaignId }) => {
      qc.invalidateQueries({ queryKey: [keys.campaigns.detail(campaignId), 'events'] });
      toast.success('Event updated');
    },
    onError: () => toast.error('Failed to update event'),
  });
}

export function useDeleteCampaignEvent() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ campaignId, eventId }: { campaignId: string; eventId: string }) =>
      campaignService.deleteEvent(campaignId, eventId),
    onSuccess: (_data, { campaignId }) => {
      qc.invalidateQueries({ queryKey: [keys.campaigns.detail(campaignId), 'events'] });
      toast.success('Event deleted');
    },
    onError: () => toast.error('Failed to delete event'),
  });
}

export function useCampaignTasks(campaignId: string, status?: string) {
  return useQuery({
    queryKey: [keys.campaigns.detail(campaignId), 'tasks', status],
    queryFn: () => campaignService.listTasks(campaignId, { status }),
    enabled: Boolean(campaignId),
    staleTime: STALE.MEDIUM,
  });
}

export function useCreateCampaignTask() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ campaignId, data }: { campaignId: string; data: any }) =>
      campaignService.createTask(campaignId, data),
    onSuccess: (_data, { campaignId }) => {
      qc.invalidateQueries({ queryKey: [keys.campaigns.detail(campaignId), 'tasks'] });
      toast.success('Task created');
    },
    onError: () => toast.error('Failed to create task'),
  });
}

export function useUpdateCampaignTask() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      campaignId,
      taskId,
      data,
    }: {
      campaignId: string;
      taskId: string;
      data: any;
    }) => campaignService.updateTask(campaignId, taskId, data),
    onSuccess: (_data, { campaignId }) => {
      qc.invalidateQueries({ queryKey: [keys.campaigns.detail(campaignId), 'tasks'] });
      toast.success('Task updated');
    },
    onError: () => toast.error('Failed to update task'),
  });
}

export function useDeleteCampaignTask() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ campaignId, taskId }: { campaignId: string; taskId: string }) =>
      campaignService.deleteTask(campaignId, taskId),
    onSuccess: (_data, { campaignId }) => {
      qc.invalidateQueries({ queryKey: [keys.campaigns.detail(campaignId), 'tasks'] });
      toast.success('Task deleted');
    },
    onError: () => toast.error('Failed to delete task'),
  });
}

export function useCreateCampaign() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: CreateCampaignDto) => campaignService.create(data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: keys.campaigns.all });
      toast.success('Campaign created');
    },
    onError: () => toast.error('Failed to create campaign'),
  });
}

export function useUpdateCampaign() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<CreateCampaignDto> }) =>
      campaignService.update(id, data),
    onMutate: async ({ id, data }) => {
      await qc.cancelQueries({ queryKey: keys.campaigns.detail(id) });
      const previous = qc.getQueryData<Campaign>(keys.campaigns.detail(id));
      qc.setQueryData<Campaign>(keys.campaigns.detail(id), (old) =>
        old ? { ...old, ...data } : old,
      );
      return { previous };
    },
    onError: (_err, { id }, context) => {
      if (context?.previous) {
        qc.setQueryData(keys.campaigns.detail(id), context.previous);
      }
      toast.error('Failed to update campaign');
    },
    onSuccess: () => toast.success('Campaign updated'),
    onSettled: (_result, _err, { id }) => {
      qc.invalidateQueries({ queryKey: keys.campaigns.all });
      qc.invalidateQueries({ queryKey: keys.campaigns.detail(id) });
    },
  });
}

export function useArchiveCampaign() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => campaignService.archive(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: keys.campaigns.all });
      toast.success('Campaign archived');
    },
    onError: () => toast.error('Failed to archive campaign'),
  });
}
