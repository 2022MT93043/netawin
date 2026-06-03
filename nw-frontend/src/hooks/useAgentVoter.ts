import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { agentVoterService } from '@/services/agent-voter.service';
import { keys } from '@/lib/queryKeys';
import { STALE } from '@/lib/queryClient';
import { toast } from 'sonner';
import type { TaskStatus } from '@/types';

export function useAgentTasks(params: any = {}) {
  return useQuery({
    queryKey: keys.agentTasks.list(params),
    queryFn: () => agentVoterService.listTasks(params),
    staleTime: STALE.MEDIUM,
  });
}

export function useCreateAgentTask() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: any) => agentVoterService.createTask(data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: keys.agentTasks.all });
      toast.success('Task created successfully');
    },
    onError: () => toast.error('Failed to create task'),
  });
}

export function useUpdateTaskStatus() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ taskId, status }: { taskId: string; status: TaskStatus }) =>
      agentVoterService.updateTaskStatus(taskId, status),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: keys.agentTasks.all });
      toast.success('Task status updated');
    },
    onError: () => toast.error('Failed to update task status'),
  });
}