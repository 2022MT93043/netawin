import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import {
  settingsService,
  type UpdateProfileDto,
  type ChangePasswordDto,
  type NotifPreferences,
} from '@/services/settings.service';
import {
  tenancyService,
  type UpdateTenantProfileDto,
} from '@/services/tenancy.service';
import { authService, type SendInviteDto } from '@/services/auth.service';
import { keys } from '@/lib/queryKeys';
import { STALE } from '@/lib/queryClient';
import { useAuthStore } from '@/store/auth.store';

export function useProfile() {
  return useQuery({
    queryKey: keys.settings.profile(),
    queryFn: () => settingsService.getProfile(),
    staleTime: STALE.MEDIUM,
  });
}

export function useUpdateProfile() {
  const qc = useQueryClient();
  const setUser = useAuthStore((s) => s.setUser);
  return useMutation({
    mutationFn: (data: UpdateProfileDto) => settingsService.updateProfile(data),
    onSuccess: (user) => {
      qc.setQueryData(keys.settings.profile(), user);
      setUser(user);
      toast.success('Profile updated');
    },
    onError: () => toast.error('Failed to update profile'),
  });
}

export function useChangePassword() {
  return useMutation({
    mutationFn: (data: ChangePasswordDto) => settingsService.changePassword(data),
    onSuccess: () => toast.success('Password changed'),
    onError: () => toast.error('Failed to change password'),
  });
}

export function useTeam() {
  return useQuery({
    queryKey: keys.settings.team(),
    queryFn: () => tenancyService.getTeam(),
    staleTime: STALE.MEDIUM,
  });
}

export function useInviteMember() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: SendInviteDto) => authService.sendInvite(data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: keys.settings.team() });
      toast.success('Invitation sent');
    },
    onError: () => toast.error('Failed to send invitation'),
  });
}

export function useUpdateMemberRole() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ userId, role }: { userId: string; role: string }) =>
      tenancyService.updateMemberRole(userId, role),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: keys.settings.team() });
      toast.success('Member role updated');
    },
    onError: () => toast.error('Failed to update role'),
  });
}

export function useRemoveMember() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => tenancyService.removeMember(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: keys.settings.team() });
      toast.success('Member removed');
    },
    onError: () => toast.error('Failed to remove member'),
  });
}

export function useAuditLogs(page = 1) {
  return useQuery({
    queryKey: keys.settings.audit(page),
    queryFn: () => settingsService.getAuditLogs(page),
    staleTime: STALE.SHORT,
  });
}

export function useTenantProfile() {
  return useQuery({
    queryKey: [...keys.settings.all, 'tenant-profile'] as const,
    queryFn: () => tenancyService.getProfile(),
    staleTime: STALE.MEDIUM,
  });
}

export function useUpdateTenantProfile() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: UpdateTenantProfileDto) => tenancyService.updateProfile(data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: [...keys.settings.all, 'tenant-profile'] });
      toast.success('Profile updated');
    },
    onError: () => toast.error('Failed to update profile'),
  });
}

export function useNotifPrefs() {
  return useQuery({
    queryKey: [...keys.settings.all, 'notif-prefs'] as const,
    queryFn: () => settingsService.getNotifPreferences(),
    staleTime: STALE.MEDIUM,
  });
}

export function useSaveNotifPrefs() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: NotifPreferences) => settingsService.updateNotifPreferences(data),
    onSuccess: (saved) => {
      qc.setQueryData([...keys.settings.all, 'notif-prefs'], saved);
      toast.success('Notification preferences saved');
    },
    onError: () => toast.error('Failed to save preferences'),
  });
}

export function useSessions() {
  return useQuery({
    queryKey: [...keys.settings.all, 'sessions'] as const,
    queryFn: () => authService.getSessions(),
    staleTime: STALE.SHORT,
  });
}

export function useRevokeSession() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (sessionId: string) => authService.revokeSession(sessionId),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: [...keys.settings.all, 'sessions'] });
      toast.success('Session revoked');
    },
    onError: () => toast.error('Failed to revoke session'),
  });
}

export function useSetupMfa() {
  return useMutation({
    mutationFn: () => authService.setupMfa(),
  });
}

export function useVerifyMfa() {
  return useMutation({
    mutationFn: (code: string) => authService.verifyMfa(code),
    onSuccess: () => toast.success('MFA enabled'),
    onError: () => toast.error('Invalid code — try again'),
  });
}

export function useDisableMfa() {
  return useMutation({
    mutationFn: (password: string) => authService.disableMfa(password),
    onSuccess: () => toast.success('MFA disabled'),
    onError: () => toast.error('Failed to disable MFA'),
  });
}
