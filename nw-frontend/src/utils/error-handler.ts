import { AxiosError } from 'axios';

export interface ErrorDetails {
  message: string;
  code: string;
  status: number;
  details?: Record<string, string>;
}

/**
 * Parses various error types into a standardized ErrorDetails object
 */
export function parseApiError(error: unknown): ErrorDetails {
  if (error instanceof AxiosError) {
    const status = error.response?.status || 0;
    const data = error.response?.data;

    return {
      message: (data as any)?.error || error.message || 'An error occurred',
      code: (data as any)?.code || 'UNKNOWN_ERROR',
      status,
      details: (data as any)?.details,
    };
  }

  if (error instanceof Error) {
    return {
      message: error.message,
      code: 'JAVASCRIPT_ERROR',
      status: 0,
    };
  }

  return {
    message: 'An unexpected error occurred',
    code: 'UNKNOWN_ERROR',
    status: 0,
  };
}

/**
 * Translates technical error details into user-friendly messages
 */
export function getErrorMessage(error: ErrorDetails): string {
  switch (error.status) {
    case 401:
      return 'Your session has expired. Please log in again.';
    case 403:
      return 'You do not have permission to perform this action.';
    case 404:
      return 'The requested resource was not found.';
    case 409:
      return 'This action conflicts with existing data. Please try again.';
    case 422:
      return 'Please check your input and try again.';
    case 429:
      return 'Too many requests. Please wait a moment and try again.';
    case 500:
    case 502:
    case 503:
      return 'Server error. Our team has been notified. Please try again later.';
    default:
      return error.message;
  }
}

/**
 * Determines if an error is worth retrying (e.g., network failure or server hiccup)
 */
export function isRetryableError(error: ErrorDetails): boolean {
  // Retry on network errors (status 0) and generic server errors
  return error.status === 0 || error.status >= 500;
}
