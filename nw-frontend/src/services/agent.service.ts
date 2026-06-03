import { apiClient, extractData } from './api';
import type { Agent, AgentTask, AgentLevel, TaskType, TaskStatus, SurveyResponse, PaginationMeta } from '@/types';

export interface CreateAgentDto {
  name: string;
  phone: string;
  email?: string;
  level?: AgentLevel;
  zone?: string;
  boothNumbers?: string[];
  supervisorId?: string;
}

export interface UpdateAgentDto extends Partial<CreateAgentDto> {
  isActive?: boolean;
}

export interface AgentListQuery {
  page?: number;
  limit?: number;
  search?: string;
  level?: AgentLevel;
  zone?: string;
  isActive?: boolean;
}

export interface CreateTaskDto {
  agentId: string;
  type: TaskType;
  title: string;
  description?: string;
  boothNumber?: string;
  dueDate?: string;
}

export interface UpdateTaskDto {
  status?: TaskStatus;
  completionNote?: string;
}

export interface TaskListQuery {
  agentId?: string;
  status?: TaskStatus;
  type?: TaskType;
  page?: number;
  limit?: number;
}

export interface SurveyListQuery {
  agentId?: string;
  voterId?: string;
  page?: number;
  limit?: number;
}

export const agentService = {
  // Agents — mounted at /api/v1/agents/agents
  async list(params: AgentListQuery = {}): Promise<{ items: Agent[]; meta: PaginationMeta }> {
    const res = await apiClient.get('/agents/agents', { params });
    return extractData(res);
  },

  async getById(id: string): Promise<Agent> {
    const res = await apiClient.get(`/agents/agents/${id}`);
    return extractData(res);
  },

  async create(data: CreateAgentDto): Promise<Agent> {
    const res = await apiClient.post('/agents/agents', data);
    return extractData(res);
  },

  async update(id: string, data: UpdateAgentDto): Promise<Agent> {
    const res = await apiClient.put(`/agents/agents/${id}`, data);
    return extractData(res);
  },

  async deactivate(id: string): Promise<void> {
    await apiClient.delete(`/agents/agents/${id}`);
  },

  async delete(id: string): Promise<void> {
    await apiClient.delete(`/agents/agents/${id}/force`);
  },

  // Tasks — mounted at /api/v1/agents/tasks
  async listTasks(params: TaskListQuery = {}): Promise<{ items: AgentTask[]; meta: PaginationMeta }> {
    const res = await apiClient.get('/agents/tasks', { params });
    return extractData(res);
  },

  async createTask(data: CreateTaskDto): Promise<AgentTask> {
    const res = await apiClient.post('/agents/tasks', data);
    return extractData(res);
  },

  async updateTask(id: string, data: UpdateTaskDto): Promise<AgentTask> {
    const res = await apiClient.put(`/agents/tasks/${id}`, data);
    return extractData(res);
  },

  // Surveys — mounted at /api/v1/agents/surveys
  async listSurveys(params: SurveyListQuery = {}): Promise<{ items: SurveyResponse[]; meta: PaginationMeta }> {
    const res = await apiClient.get('/agents/surveys', { params });
    return extractData(res);
  },
};
