import { useMemo } from 'react';
import { cn } from '@/utils/cn';

export interface PasswordScore {
  score: 0 | 1 | 2 | 3 | 4;
  label: string;
}

const RULES = [
  (p: string) => p.length >= 8,
  (p: string) => /[A-Z]/.test(p),
  (p: string) => /[0-9]/.test(p),
  (p: string) => /[^A-Za-z0-9]/.test(p),
];

const LEVELS: Array<{ label: string; color: string }> = [
  { label: '', color: 'bg-surface-200 dark:bg-surface-600' },
  { label: 'Weak', color: 'bg-error' },
  { label: 'Fair', color: 'bg-warning' },
  { label: 'Good', color: 'bg-accent-500' },
  { label: 'Strong', color: 'bg-success' },
];

export function scorePassword(password: string): PasswordScore {
  if (!password) return { score: 0, label: '' };
  const passed = RULES.filter((r) => r(password)).length as 0 | 1 | 2 | 3 | 4;
  return { score: passed, label: LEVELS[passed].label };
}

interface PasswordStrengthProps {
  password: string;
  className?: string;
}

export function PasswordStrength({ password, className }: PasswordStrengthProps) {
  const { score, label } = useMemo(() => scorePassword(password), [password]);

  if (!password) return null;

  return (
    <div className={cn('space-y-1', className)} aria-live="polite" aria-atomic>
      <div
        className="flex gap-1"
        role="meter"
        aria-label={`Password strength: ${label}`}
        aria-valuenow={score}
        aria-valuemin={0}
        aria-valuemax={4}
      >
        {[1, 2, 3, 4].map((level) => (
          <div
            key={level}
            className={cn(
              'h-1.5 flex-1 rounded-full transition-colors duration-300',
              score >= level ? LEVELS[score].color : 'bg-surface-200 dark:bg-surface-600',
            )}
          />
        ))}
      </div>
      {label && (
        <p
          className={cn(
            'text-xs font-medium',
            score === 1 && 'text-error',
            score === 2 && 'text-warning',
            score === 3 && 'text-accent-600',
            score === 4 && 'text-success',
          )}
        >
          {label}
        </p>
      )}
    </div>
  );
}
