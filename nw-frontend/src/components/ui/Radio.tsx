import { forwardRef, type InputHTMLAttributes, type ReactNode } from 'react';
import { cn } from '@/utils/cn';

// ── Single radio ──────────────────────────────────────────────────────────────

interface RadioProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'size'> {
  label?: string;
  description?: string;
  size?: 'sm' | 'md' | 'lg';
}

const sizeMap = {
  sm: { dot: 'h-3.5 w-3.5', inner: 'h-1.5 w-1.5', text: 'text-sm' },
  md: { dot: 'h-4  w-4', inner: 'h-2 w-2', text: 'text-sm' },
  lg: { dot: 'h-5  w-5', inner: 'h-2.5 w-2.5', text: 'text-base' },
};

export const Radio = forwardRef<HTMLInputElement, RadioProps>(
  ({ label, description, size = 'md', className, id, ...props }, ref) => {
    const inputId = id ?? label?.toLowerCase().replace(/\s+/g, '-');
    const s = sizeMap[size];
    return (
      <div className={cn('flex items-start gap-2.5', className)}>
        <div className={cn(s.dot, 'relative flex-shrink-0 mt-px')}>
          <input ref={ref} type="radio" id={inputId} className="sr-only peer" {...props} />
          <div
            className={cn(
              s.dot,
              'rounded-full border-2 flex items-center justify-center transition-colors',
              'border-surface-300 bg-white dark:border-surface-600 dark:bg-surface-800',
              'peer-checked:border-primary-500',
              'peer-focus-visible:ring-2 peer-focus-visible:ring-primary-500 peer-focus-visible:ring-offset-1',
              'peer-disabled:opacity-50',
            )}
            aria-hidden
            onClick={() => {
              (document.getElementById(inputId ?? '') as HTMLInputElement | null)?.click();
            }}
          >
            <div
              className={cn(
                s.inner,
                'rounded-full bg-primary-500 opacity-0 peer-checked:opacity-100 transition-opacity',
              )}
            />
          </div>
        </div>
        {(label || description) && (
          <label htmlFor={inputId} className="cursor-pointer">
            {label && (
              <p className={cn(s.text, 'font-medium text-surface-800 dark:text-surface-100')}>
                {label}
              </p>
            )}
            {description && <p className="text-xs text-surface-500 mt-0.5">{description}</p>}
          </label>
        )}
      </div>
    );
  },
);
Radio.displayName = 'Radio';

// ── Radio group ───────────────────────────────────────────────────────────────

export interface RadioOption {
  value: string;
  label: string;
  description?: string;
  disabled?: boolean;
}

interface RadioGroupProps {
  name: string;
  value?: string;
  onChange?: (value: string) => void;
  options: RadioOption[];
  label?: string;
  error?: string;
  orientation?: 'vertical' | 'horizontal';
  size?: 'sm' | 'md' | 'lg';
  children?: ReactNode;
}

export function RadioGroup({
  name,
  value,
  onChange,
  options,
  label,
  error,
  orientation = 'vertical',
  size,
}: RadioGroupProps) {
  return (
    <fieldset className="flex flex-col gap-1">
      {label && (
        <legend className="text-sm font-medium text-surface-700 dark:text-surface-200 mb-1">
          {label}
        </legend>
      )}
      <div
        className={cn('flex gap-3', orientation === 'vertical' ? 'flex-col' : 'flex-row flex-wrap')}
      >
        {options.map((opt) => (
          <Radio
            key={opt.value}
            name={name}
            value={opt.value}
            label={opt.label}
            description={opt.description}
            checked={value === opt.value}
            disabled={opt.disabled}
            size={size}
            onChange={() => onChange?.(opt.value)}
          />
        ))}
      </div>
      {error && <p className="text-xs text-error mt-1">{error}</p>}
    </fieldset>
  );
}
