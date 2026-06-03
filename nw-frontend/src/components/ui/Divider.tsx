import { type ReactNode } from 'react';
import { cn } from '@/utils/cn';

interface DividerProps {
  /** Text or element displayed in the centre of the divider */
  label?: ReactNode;
  orientation?: 'horizontal' | 'vertical';
  className?: string;
  /** Tailwind border-color class, e.g. "border-primary-200" */
  color?: string;
}

export function Divider({ label, orientation = 'horizontal', className, color }: DividerProps) {
  if (orientation === 'vertical') {
    return (
      <div
        className={cn(
          'inline-block self-stretch w-px',
          color ?? 'bg-surface-200 dark:bg-surface-700',
          className,
        )}
        aria-hidden
      />
    );
  }

  if (label) {
    return (
      <div className={cn('flex items-center gap-3', className)}>
        <div
          className={cn('flex-1 border-t', color ?? 'border-surface-200 dark:border-surface-700')}
          aria-hidden
        />
        <span className="flex-shrink-0 text-xs text-surface-400 font-medium">{label}</span>
        <div
          className={cn('flex-1 border-t', color ?? 'border-surface-200 dark:border-surface-700')}
          aria-hidden
        />
      </div>
    );
  }

  return (
    <hr
      className={cn('border-t', color ?? 'border-surface-200 dark:border-surface-700', className)}
      aria-hidden
    />
  );
}
