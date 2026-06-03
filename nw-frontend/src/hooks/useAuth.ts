import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate, useLocation } from 'react-router-dom';
import { toast } from 'sonner';
import { authService, type RegisterRequest } from '@/services/auth.service';
import { useAuthStore } from '@/store';
import type { LoginRequest } from '@/types';

export function useAuth() {
  const { user, isAuthenticated, setAuth, clearAuth } = useAuthStore();
  const navigate = useNavigate();
  const location = useLocation();
  const queryClient = useQueryClient();

  // ── Login ──────────────────────────────────────────────────────────────────

  const loginMutation = useMutation({
    mutationFn: (credentials: LoginRequest) => authService.login(credentials),
    onSuccess: ({ user: authUser, tokens }) => {
      setAuth(authUser, tokens.accessToken, tokens.refreshToken);
      toast.success(`Welcome back, ${authUser.fullName.split(' ')[0]}!`);
      // Redirect to the page that triggered the login, or dashboard
      const from = (location.state as { from?: Location })?.from?.pathname ?? '/dashboard';
      navigate(from, { replace: true });
    },
  });

  // ── Register ───────────────────────────────────────────────────────────────

  const registerMutation = useMutation({
    mutationFn: (data: RegisterRequest) => authService.register(data),
    onSuccess: ({ user: authUser, tokens }) => {
      setAuth(authUser, tokens.accessToken, tokens.refreshToken);
      toast.success('Account created! Welcome to NetaWin.');
      navigate('/dashboard', { replace: true });
    },
  });

  // ── Logout ─────────────────────────────────────────────────────────────────

  const logoutMutation = useMutation({
    mutationFn: () => authService.logout(),
    onSettled: () => {
      clearAuth();
      queryClient.clear();
      navigate('/auth/login', { replace: true });
    },
  });

  // ── Forgot password ────────────────────────────────────────────────────────

  const forgotPasswordMutation = useMutation({
    mutationFn: (email: string) => authService.forgotPassword(email),
  });

  // ── Reset password ─────────────────────────────────────────────────────────

  const resetPasswordMutation = useMutation({
    mutationFn: ({ token, newPassword }: { token: string; newPassword: string }) =>
      authService.resetPassword(token, newPassword),
    onSuccess: () => {
      toast.success('Password reset successfully. Please sign in.');
      navigate('/auth/login', { replace: true });
    },
  });

  return {
    user,
    isAuthenticated,

    login: loginMutation.mutate,
    isLoggingIn: loginMutation.isPending,
    loginError: loginMutation.error,

    register: registerMutation.mutate,
    isRegistering: registerMutation.isPending,
    registerError: registerMutation.error,

    logout: logoutMutation.mutate,
    isLoggingOut: logoutMutation.isPending,

    forgotPassword: forgotPasswordMutation.mutate,
    isSendingReset: forgotPasswordMutation.isPending,

    resetPassword: resetPasswordMutation.mutate,
    isResettingPw: resetPasswordMutation.isPending,
    resetPasswordError: resetPasswordMutation.error,
  };
}
