import { QueryClient, QueryCache, MutationCache } from '@tanstack/react-query';
import { toast } from 'sonner';
import axios from 'axios';

// ── Helpers ───────────────────────────────────────────────────────────────────

function isNetworkError(error: unknown): boolean {
  return axios.isAxiosError(error) && !error.response;
}

function isClientError(error: unknown): boolean {
  if (!axios.isAxiosError(error)) return false;
  const status = error.response?.status ?? 0;
  return status >= 400 && status < 500;
}

function getErrorMessage(error: unknown): string {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data as Record<string, unknown> | undefined;
    return (
      (typeof data?.message === 'string' ? data.message : undefined) ??
      (typeof data?.error === 'string' ? data.error : undefined) ??
      error.message ??
      'Request failed'
    );
  }
  return error instanceof Error ? error.message : 'Unexpected error';
}

// ── Retry logic ───────────────────────────────────────────────────────────────
// Never retry 4xx (client errors — bad request, not found, forbidden).
// Retry up to 2 times for network failures or 5xx.

function shouldRetry(failureCount: number, error: unknown): boolean {
  if (isClientError(error)) return false;
  return failureCount < 2;
}

// ── QueryClient factory ───────────────────────────────────────────────────────

export function createQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 2 * 60 * 1000,
        gcTime: 10 * 60 * 1000,
        retry: shouldRetry,
        refetchOnWindowFocus: false,
        refetchOnReconnect: true,
      },
      mutations: {
        retry: 0,
      },
    },
    queryCache: new QueryCache({
      onError(error, query) {
        if (query.meta?.silentError) return;
        if (isClientError(error)) return;
        const msg = isNetworkError(error)
          ? 'Network error — check your connection'
          : getErrorMessage(error);
        toast.error(msg, { id: 'query-error' });
      },
    }),
    mutationCache: new MutationCache({
      onError(error, _variables, _context, mutation) {
        if (mutation.meta?.silentError) return;
        if (isClientError(error)) return;
        const msg = isNetworkError(error)
          ? 'Network error — check your connection'
          : getErrorMessage(error);
        toast.error(msg, { id: 'mutation-error' });
      },
    }),
  });
}

// Singleton used throughout the app — import this instead of creating your own
export const queryClient = createQueryClient();

// ── Stale-time constants ──────────────────────────────────────────────────────

export const STALE = {
  REALTIME: 0,
  SHORT: 30 * 1_000,
  DEFAULT: 2 * 60 * 1_000,
  MEDIUM: 5 * 60 * 1_000,
  LONG: 15 * 60 * 1_000,
  PERMANENT: Infinity,
} as const;
