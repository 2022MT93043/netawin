import { apiClient, extractData } from './api';
import type { AuthTokens, AuthUser, LoginRequest } from '@/types';

export interface RegisterRequest {
  fullName: string;
  email: string;
  password: string;
  phone?: string;
  inviteToken?: string;
}

export interface SendInviteDto {
  name: string;
  email?: string;
  mobile?: string;
  role: string;
}

export const authService = {
  async login(credentials: LoginRequest): Promise<{ user: AuthUser; tokens: AuthTokens }> {
    const res = await apiClient.post('/auth/login', credentials);
    const payload = extractData(res) as any;
    if (payload.tokens) return payload;
    // backend may return { accessToken, user } (refresh token set in httpOnly cookie)
    return {
      user: payload.user,
      tokens: {
        accessToken: payload.accessToken,
        refreshToken: payload.refreshToken ?? null,
        expiresIn: payload.expiresIn ?? 0,
      },
    };
  },

  async register(data: RegisterRequest): Promise<{ user: AuthUser; tokens: AuthTokens }> {
    const res = await apiClient.post('/auth/register', data);
    const payload = extractData(res) as any;
    if (payload.tokens) return payload;
    return {
      user: payload.user,
      tokens: {
        accessToken: payload.accessToken,
        refreshToken: payload.refreshToken ?? null,
        expiresIn: payload.expiresIn ?? 0,
      },
    };
  },

  async refresh(refreshToken: string): Promise<AuthTokens> {
    const res = await apiClient.post('/auth/refresh', { refreshToken });
    return extractData(res);
  },

  async logout(): Promise<void> {
    await apiClient.post('/auth/logout');
  },

  async getMe(): Promise<AuthUser> {
    const res = await apiClient.get('/auth/me');
    return extractData(res);
  },

  async forgotPassword(email: string): Promise<void> {
    await apiClient.post('/auth/forgot-password', { email });
  },

  async resetPassword(token: string, newPassword: string): Promise<void> {
    await apiClient.post('/auth/reset-password', { token, newPassword });
  },

  async verifyEmail(token: string): Promise<void> {
    await apiClient.post('/auth/verify-email', { token });
  },

  async changePassword(currentPassword: string, newPassword: string): Promise<void> {
    await apiClient.post('/auth/change-password', { currentPassword, newPassword });
  },

  async sendInvite(data: SendInviteDto): Promise<void> {
    await apiClient.post('/auth/invite', data);
  },

  async getSessions(): Promise<AuthSession[]> {
    const res = await apiClient.get('/auth/sessions');
    return extractData(res);
  },

  async revokeSession(sessionId: string): Promise<void> {
    await apiClient.delete(`/auth/sessions/${sessionId}`);
  },

  async setupMfa(): Promise<{ qrCodeUrl: string; secret: string }> {
    const res = await apiClient.post('/auth/mfa/setup');
    return extractData(res);
  },

  async verifyMfa(code: string): Promise<void> {
    await apiClient.post('/auth/mfa/verify', { code });
  },

  async disableMfa(password: string): Promise<void> {
    await apiClient.post('/auth/mfa/disable', { password });
  },
};

export interface AuthSession {
  id: string;
  deviceName?: string;
  ipAddress?: string;
  userAgent?: string;
  createdAt: string;
  lastActiveAt: string;
  isCurrent: boolean;
}
