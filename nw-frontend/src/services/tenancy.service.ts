import { apiClient, extractData } from './api';
import type { UserRole } from '@/types';

export interface TenantProfile {
  id: string;
  name: string;
  constituency: string;
  state: string;
  district?: string;
  bio?: string;
  manifesto?: string;
  photoUrl?: string;
  primaryColor?: string;
  secondaryColor?: string;
  websiteUrl?: string;
}

export interface UpdateTenantProfileDto {
  name?: string;
  bio?: string;
  manifesto?: string;
  photoUrl?: string;
  primaryColor?: string;
  secondaryColor?: string;
  websiteUrl?: string;
}

export interface TenantTeamMember {
  id: string;
  fullName: string;
  email: string;
  phone?: string;
  role: UserRole;
  isActive: boolean;
  createdAt: string;
  lastLoginAt?: string;
}

export interface InviteTeamMemberDto {
  fullName: string;
  email?: string;
  phone?: string;
  role: UserRole;
}

export const tenancyService = {
  async getProfile(): Promise<TenantProfile> {
    const res = await apiClient.get('/tenancy/profile');
    return extractData(res);
  },

  async updateProfile(data: UpdateTenantProfileDto): Promise<TenantProfile> {
    const res = await apiClient.put('/tenancy/profile', data);
    return extractData(res);
  },

  async getTeam(): Promise<TenantTeamMember[]> {
    const res = await apiClient.get('/tenancy/team');
    return extractData(res);
  },

  async inviteMember(data: InviteTeamMemberDto): Promise<TenantTeamMember> {
    const res = await apiClient.post('/tenancy/team', data);
    return extractData(res);
  },

  async updateMemberRole(userId: string, role: UserRole): Promise<TenantTeamMember> {
    const res = await apiClient.put(`/tenancy/team/${userId}/role`, { role });
    return extractData(res);
  },

  async removeMember(userId: string): Promise<void> {
    await apiClient.delete(`/tenancy/team/${userId}`);
  },
};
