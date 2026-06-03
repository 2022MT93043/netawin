import { useEffect, useRef, useCallback, useState } from 'react';

const ACTIVITY_EVENTS = [
  'mousedown',
  'mousemove',
  'keydown',
  'scroll',
  'touchstart',
  'click',
] as const;

interface UseSessionTimeoutOptions {
  /** Total inactivity duration before auto-logout (ms). Default: 25 min */
  timeoutMs?: number;
  /** How long before timeout to show the warning modal (ms). Default: 2 min */
  warningMs?: number;
  onTimeout: () => void;
}

interface SessionTimeoutState {
  showWarning: boolean;
  /** Seconds remaining when the warning is visible */
  secondsLeft: number;
  /** Call this to reset the timer (user clicked "Stay signed in") */
  extendSession: () => void;
}

export function useSessionTimeout({
  timeoutMs = 25 * 60 * 1000,
  warningMs = 2 * 60 * 1000,
  onTimeout,
}: UseSessionTimeoutOptions): SessionTimeoutState {
  const [showWarning, setShowWarning] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(warningMs / 1000);

  const warningTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const logoutTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const countdownRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const clearTimers = useCallback(() => {
    if (warningTimerRef.current) clearTimeout(warningTimerRef.current);
    if (logoutTimerRef.current) clearTimeout(logoutTimerRef.current);
    if (countdownRef.current) clearInterval(countdownRef.current);
  }, []);

  const startTimers = useCallback(() => {
    clearTimers();
    setShowWarning(false);
    setSecondsLeft(warningMs / 1000);

    warningTimerRef.current = setTimeout(() => {
      setShowWarning(true);
      setSecondsLeft(warningMs / 1000);

      // Countdown tick
      countdownRef.current = setInterval(() => {
        setSecondsLeft((s) => {
          if (s <= 1) {
            clearInterval(countdownRef.current!);
            return 0;
          }
          return s - 1;
        });
      }, 1000);

      // Final logout
      logoutTimerRef.current = setTimeout(() => {
        setShowWarning(false);
        onTimeout();
      }, warningMs);
    }, timeoutMs - warningMs);
  }, [clearTimers, timeoutMs, warningMs, onTimeout]);

  // Reset on any user activity
  useEffect(() => {
    startTimers();

    function handleActivity() {
      if (!showWarning) startTimers();
    }

    ACTIVITY_EVENTS.forEach((e) => document.addEventListener(e, handleActivity, { passive: true }));
    return () => {
      ACTIVITY_EVENTS.forEach((e) => document.removeEventListener(e, handleActivity));
      clearTimers();
    };
  }, [startTimers, clearTimers, showWarning]);

  const extendSession = useCallback(() => {
    startTimers();
  }, [startTimers]);

  return { showWarning, secondsLeft, extendSession };
}
