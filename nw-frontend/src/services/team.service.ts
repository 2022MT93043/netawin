import { apiClient, extractData } from './api';
import type { PaginationMeta, UserRole } from '@/types';

export interface TeamMember {
  id: string;
  fullName: string;
  email: string;
  role: UserRole;
  isActive: boolean;
  createdAt: string;
  lastLoginAt?: string;
}

export interface ListTeamMembersQuery {
  page?: number;
  limit?: number;
  search?: string;
}

export interface InviteMemberDto {
  fullName: string;
  email: string;
  role: UserRole;
}

export const teamService = {
  async listTeamMembers(params: ListTeamMembersQuery = {}): Promise<{ items: TeamMember[]; meta: PaginationMeta }> {
    const res = await apiClient.get('/tenancy/team', { params });
    return extractData(res);
  },

  async inviteMember(data: InviteMemberDto): Promise<TeamMember> {
    const res = await apiClient.post('/tenancy/team', data);
    return extractData(res);
  },

  async updateMemberRole(memberId: string, role: UserRole): Promise<TeamMember> {
    const res = await apiClient.put(`/tenancy/team/${memberId}/role`, { role });
    return extractData(res);
  },

  async removeMember(memberId: string): Promise<void> {
    await apiClient.delete(`/tenancy/team/${memberId}`);
  },
};