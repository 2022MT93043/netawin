import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { electionDayService } from '@/services/election-day.service';
import { toast } from 'sonner';

export function useLiveBooths() {
  return useQuery({
    queryKey: ['election-day', 'booths'],
    queryFn: () => electionDayService.listBooths(),
    refetchInterval: 120000, // 2 minutes
  });
}

export function useLiveCheckins() {
  return useQuery({
    queryKey: ['election-day', 'checkins'],
    queryFn: () => electionDayService.listCheckins(),
    refetchInterval: 60000, // Refresh every minute
  });
}

export function useReportTurnout() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ boothId, ...data }: { boothId: string; hour: number; estimatedTurnout: number; reportedByAgentId: string }) =>
      electionDayService.reportTurnout(boothId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['election-day', 'booths'] });
      toast.success('Turnout reported successfully');
    },
  });
}

export function useGenerateVoterSlips() {
  return useMutation({
    mutationFn: (boothId: string) => electionDayService.generateVoterSlips(boothId),
    onSuccess: () => toast.success('Voter slips generation started'),
  });
}