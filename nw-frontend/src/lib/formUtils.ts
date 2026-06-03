import type { FieldValues, Path, UseFormSetError } from 'react-hook-form';
import axios from 'axios';

/**
 * Maps server-side validation errors onto react-hook-form fields.
 *
 * Expected API shapes handled:
 *   422 { errors: { fieldName: string[] } }     — per-field validation
 *   400 { message: 'Some error' }               — maps to root.serverError
 *   Any AxiosError with a message               — maps to root.serverError
 */
export function applyServerErrors<T extends FieldValues>(
  error: unknown,
  setError: UseFormSetError<T>,
): void {
  if (!axios.isAxiosError(error)) return;

  const data = error.response?.data as Record<string, unknown> | undefined;

  // Per-field validation errors from the server (422 shape)
  if (data?.errors && typeof data.errors === 'object') {
    const fieldErrors = data.errors as Record<string, string | string[]>;
    for (const [field, messages] of Object.entries(fieldErrors)) {
      const message = Array.isArray(messages) ? messages[0] : messages;
      setError(field as Path<T>, { type: 'server', message });
    }
    return;
  }

  // Single message (400 / 409 / etc.)
  const message =
    (typeof data?.message === 'string' ? data.message : undefined) ??
    (typeof data?.error === 'string' ? data.error : undefined) ??
    error.message ??
    'An error occurred';

  setError('root' as Path<T>, { type: 'server', message });
}

/**
 * Convenience hook — returns a stable callback that calls applyServerErrors.
 * Usage: const handleServerError = useServerErrors(setError);
 */
export function useServerErrors<T extends FieldValues>(setError: UseFormSetError<T>) {
  return (error: unknown) => applyServerErrors(error, setError);
}

// ── Phone validators ──────────────────────────────────────────────────────────

/** Indian mobile number: +91 followed by 6-9 and 9 more digits */
export const INDIAN_PHONE_REGEX = /^\+91[6-9]\d{9}$/;

export const PHONE_MESSAGE = 'Use format +91XXXXXXXXXX';
