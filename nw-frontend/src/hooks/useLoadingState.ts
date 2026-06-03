import { useState, useCallback } from 'react';

/**
 * Simple hook to manage a boolean loading state.
 * Ideal for controlling Spinner visibility or Button loading states.
 */
export function useLoadingState(initialState = false) {
  const [isLoading, setIsLoading] = useState(initialState);

  const startLoading = useCallback(() => setIsLoading(true), []);
  const stopLoading = useCallback(() => setIsLoading(false), []);
  const toggle = useCallback(() => setIsLoading((p) => !p), []);

  return {
    isLoading,
    startLoading,
    stopLoading,
    toggle,
  };
}
