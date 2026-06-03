import { type InputHTMLAttributes } from 'react';
import { cn } from '@/utils/cn';

type SwitchSize = 'sm' | 'md' | 'lg';

const sizeConfig: Record<SwitchSize, { track: string; thumb: string; thumbOn: string }> = {
  sm: { track: 'h-4 w-7', thumb: 'h-3 w-3', thumbOn: 'translate-x-3' },
  md: { track: 'h-5 w-9', thumb: 'h-4 w-4', thumbOn: 'translate-x-4' },
  lg: { track: 'h-6 w-11', thumb: 'h-5 w-5', thumbOn: 'translate-x-5' },
};

interface SwitchProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'size'> {
  label?: string;
  description?: string;
  size?: SwitchSize;
}

export function Switch({
  label,
  description,
  size = 'md',
  checked,
  disabled,
  className,
  onChange,
  id,
  ...props
}: SwitchProps) {
  const cfg = sizeConfig[size];
  const inputId = id ?? label?.toLowerCase().replace(/\s+/g, '-');

  return (
    <div className={cn('flex items-center gap-3', className)}>
      <div className="relative flex-shrink-0">
        <input
          type="checkbox"
          role="switch"
          aria-checked={checked}
          checked={checked}
          disabled={disabled}
          onChange={onChange}
          id={inputId}
          className="sr-only peer"
          {...props}
        />
        <div
          className={cn(
            cfg.track,
            'rounded-full transition-colors duration-200 cursor-pointer',
            'peer-checked:bg-primary-500 bg-surface-300 dark:bg-surface-600',
            'peer-focus-visible:ring-2 peer-focus-visible:ring-primary-500 peer-focus-visible:ring-offset-2',
            'peer-disabled:cursor-not-allowed peer-disabled:opacity-50',
          )}
          onClick={() =>
            !disabled &&
            (document.getElementById(inputId ?? '') as HTMLInputElement | null)?.click()
          }
          aria-hidden
        >
          <div
            className={cn(
              cfg.thumb,
              'absolute top-0.5 left-0.5 rounded-full bg-white shadow transition-transform duration-200',
              checked ? cfg.thumbOn : 'translate-x-0',
            )}
          />
        </div>
      </div>

      {(label || description) && (
        <label htmlFor={inputId} className={cn('cursor-pointer', disabled && 'opacity-50')}>
          {label && (
            <p className="text-sm font-medium text-surface-800 dark:text-surface-100">{label}</p>
          )}
          {description && <p className="text-xs text-surface-500">{description}</p>}
        </label>
      )}
    </div>
  );
}
