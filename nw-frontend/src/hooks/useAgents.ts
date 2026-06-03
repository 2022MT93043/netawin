import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import {
  agentService,
  type CreateAgentDto,
  type UpdateAgentDto,
  type AgentListQuery,
  type CreateTaskDto,
  type UpdateTaskDto,
  type TaskListQuery,
  type SurveyListQuery,
} from '@/services/agent.service';
import { keys } from '@/lib/queryKeys';

export function useAgents(params: AgentListQuery = {}) {
  return useQuery({
    queryKey: keys.agents.list(params),
    queryFn: () => agentService.list(params),
  });
}

export function useAgent(id: string) {
  return useQuery({
    queryKey: keys.agents.detail(id),
    queryFn: () => agentService.getById(id),
    enabled: Boolean(id),
  });
}

export function useCreateAgent() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: CreateAgentDto) => agentService.create(data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: keys.agents.all });
      toast.success('Agent added');
    },
    onError: () => toast.error('Failed to add agent'),
  });
}

export function useUpdateAgent() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateAgentDto }) =>
      agentService.update(id, data),
    onSuccess: (_result, { id }) => {
      qc.invalidateQueries({ queryKey: keys.agents.all });
      qc.invalidateQueries({ queryKey: keys.agents.detail(id) });
      toast.success('Agent updated');
    },
    onError: () => toast.error('Failed to update agent'),
  });
}

export function useDeactivateAgent() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => agentService.deactivate(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: keys.agents.all });
      toast.success('Agent deactivated');
    },
    onError: () => toast.error('Failed to deactivate agent'),
  });
}

export function useDeleteAgent() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => agentService.delete(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: keys.agents.all });
      toast.success('Agent deleted');
    },
    onError: () => toast.error('Failed to delete agent'),
  });
}

export function useAgentTasks(params: TaskListQuery = {}) {
  return useQuery({
    queryKey: keys.agents.tasks(params as any),
    queryFn: () => agentService.listTasks(params),
    enabled: params.agentId !== undefined ? Boolean(params.agentId) : true,
  });
}

export function useCreateTask() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: CreateTaskDto) => agentService.createTask(data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: keys.agents.all });
      toast.success('Task created');
    },
    onError: () => toast.error('Failed to create task'),
  });
}

export function useUpdateTask() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateTaskDto }) =>
      agentService.updateTask(id, data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: keys.agents.all });
      toast.success('Task updated');
    },
    onError: () => toast.error('Failed to update task'),
  });
}

export function useSurveyResponses(params: SurveyListQuery = {}) {
  return useQuery({
    queryKey: [...keys.agents.all, 'surveys', params] as const,
    queryFn: () => agentService.listSurveys(params),
  });
}
