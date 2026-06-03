import { useCallback } from 'react';
import { useToast } from './useToast';
import { parseApiError, getErrorMessage } from '@/utils/error-handler';

/**
 * Hook to manually trigger the global error UI (toasts) for any error.
 * Standardizes error parsing and messaging using the application's branding.
 *
 * @example
 * const handleError = useErrorHandler();
 * try { ... } catch (err) { handleError(err); }
 */
export function useErrorHandler() {
  const toast = useToast();

  return useCallback(
    (error: unknown) => {
      const details = parseApiError(error);
      const message = getErrorMessage(details);
      toast.error(message);
    },
    [toast],
  );
}
