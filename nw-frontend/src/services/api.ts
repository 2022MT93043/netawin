import axios, { type AxiosError, type InternalAxiosRequestConfig, type AxiosResponse } from 'axios';
import { toast } from 'sonner';
import type { ApiResponse } from '@/types';
import { useAuthStore } from '@/store/auth.store';

const API_BASE = import.meta.env.VITE_API_BASE_URL ?? '/api/v1';

export const apiClient = axios.create({
  baseURL: API_BASE,
  timeout: 30_000,
  headers: {
    'Content-Type': 'application/json',
    'X-Requested-With': 'XMLHttpRequest', // CSRF protection: signals AJAX request
  },
});

if (import.meta.env.DEV) {
  apiClient.interceptors.request.use((config: InternalAxiosRequestConfig) => {
    console.debug(
      `[API →] ${config.method?.toUpperCase()} ${config.baseURL}${config.url}`,
      config.params ?? '',
    );
    return config;
  });

  apiClient.interceptors.response.use(
    (response: AxiosResponse) => {
      console.debug(`[API ←] ${response.status} ${response.config.url}`, response.data);
      return response;
    },
    (error: AxiosError) => {
      console.warn(
        `[API ✗] ${error.response?.status ?? 'NET'} ${error.config?.url}`,
        error.message,
      );
      return Promise.reject(error);
    },
  );
}

// ── Request interceptor: inject access token ──────────────────────────────────

apiClient.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  const token = localStorage.getItem('nw_access_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// ── Response interceptor: handle 401 with token refresh ──────────────────────

apiClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError<ApiResponse<unknown>>) => {
    const originalRequest = error.config as InternalAxiosRequestConfig & { _retry?: boolean };
    const status = error.response?.status;

    if (status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      try {
        // Use cookie-based refresh: backend sets httpOnly refresh cookie on login
        const { data } = await axios.post<ApiResponse<{ accessToken: string; refreshToken?: string }>>(
          `${API_BASE}/auth/refresh`,
          {},
          { withCredentials: true },
        );

        const tokens = data.data!;
        if (!tokens?.accessToken) throw new Error('Refresh failed');
        useAuthStore.getState().updateTokens(tokens.accessToken, tokens.refreshToken ?? null);
        originalRequest.headers.Authorization = `Bearer ${tokens.accessToken}`;
        return apiClient(originalRequest);
      } catch {
        useAuthStore.getState().clearAuth();
        window.location.href = '/auth/login';
      }
    }

    if (status && status >= 500) {
      const message =
        (error.response?.data as ApiResponse<unknown>)?.error ?? 'Server error. Please try again.';
      toast.error(message);
    }

    return Promise.reject(error);
  },
);

// ── Response unwrapper ────────────────────────────────────────────────────────

export function extractData<T>(response: { data: ApiResponse<T> }): T {
  if (!response.data.success || response.data.data === undefined) {
    throw new Error(response.data.error ?? 'API error');
  }
  return response.data.data;
}

// ── Typed pagination response helper ─────────────────────────────────────────

export interface PagedResponse<T> {
  items: T[];
  meta: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNext: boolean;
    hasPrev: boolean;
  };
}
