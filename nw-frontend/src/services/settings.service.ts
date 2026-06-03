import { apiClient, extractData } from './api';
import type { AuthUser } from '@/types';

export interface UpdateProfileDto {
  fullName?: string;
  avatarUrl?: string;
  phone?: string;
}

export interface ChangePasswordDto {
  currentPassword: string;
  newPassword: string;
}

export interface TeamMember {
  id: string;
  email: string;
  fullName: string;
  role: string;
  isActive: boolean;
  joinedAt: string;
}

export interface InviteMemberDto {
  email: string;
  role: string;
}

export interface AuditLog {
  id: string;
  userId: string;
  userEmail: string;
  action: string;
  resource: string;
  resourceId?: string;
  createdAt: string;
}

export interface NotifPreferences {
  emailDigest: boolean;
  campaignAlerts: boolean;
  agentUpdates: boolean;
  publishingDone: boolean;
  whatsappAlerts: boolean;
  pushEnabled: boolean;
}

export const settingsService = {
  async getProfile(): Promise<AuthUser> {
    const res = await apiClient.get('/settings/profile');
    return extractData(res);
  },

  async updateProfile(data: UpdateProfileDto): Promise<AuthUser> {
    const res = await apiClient.put('/settings/profile', data);
    return extractData(res);
  },

  async changePassword(data: ChangePasswordDto): Promise<void> {
    await apiClient.put('/settings/password', data);
  },

  async getTeam(): Promise<TeamMember[]> {
    const res = await apiClient.get('/settings/team');
    return extractData(res);
  },

  async inviteMember(data: InviteMemberDto): Promise<TeamMember> {
    const res = await apiClient.post('/settings/team/invite', data);
    return extractData(res);
  },

  async removeMember(id: string): Promise<void> {
    await apiClient.delete(`/settings/team/${id}`);
  },

  async getAuditLogs(page = 1): Promise<{ items: AuditLog[]; total: number }> {
    const res = await apiClient.get('/settings/audit', { params: { page } });
    return extractData(res);
  },

  async getNotifPreferences(): Promise<NotifPreferences> {
    const res = await apiClient.get('/notifications/preferences');
    return extractData(res);
  },

  async updateNotifPreferences(data: NotifPreferences): Promise<NotifPreferences> {
    const res = await apiClient.put('/notifications/preferences', data);
    return extractData(res);
  },
};
