import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { AuthUser } from '@/types';

interface AuthState {
  user: AuthUser | null;
  accessToken: string | null;
  refreshToken: string | null;
  isAuthenticated: boolean;

  setAuth: (user: AuthUser, accessToken: string, refreshToken?: string | null) => void;
  setUser: (user: AuthUser) => void;
  updateTokens: (accessToken: string, refreshToken?: string | null) => void;
  clearAuth: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      accessToken: null,
      refreshToken: null,
      isAuthenticated: false,

      setAuth: (user, accessToken, refreshToken) => {
        localStorage.setItem('nw_access_token', accessToken);
        if (refreshToken) localStorage.setItem('nw_refresh_token', refreshToken);
        set({ user, accessToken, refreshToken: refreshToken ?? null, isAuthenticated: true });
      },

      setUser: (user) => set({ user }),

      updateTokens: (accessToken, refreshToken) => {
        localStorage.setItem('nw_access_token', accessToken);
        if (refreshToken) localStorage.setItem('nw_refresh_token', refreshToken);
        set({ accessToken, refreshToken: refreshToken ?? null });
      },

      clearAuth: () => {
        localStorage.removeItem('nw_access_token');
        localStorage.removeItem('nw_refresh_token');
        set({ user: null, accessToken: null, refreshToken: null, isAuthenticated: false });
      },
    }),
    {
      name: 'nw-auth',
      partialize: (state) => ({ user: state.user, isAuthenticated: state.isAuthenticated }),
    },
  ),
);
