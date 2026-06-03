import { forwardRef, type InputHTMLAttributes } from 'react';
import { Check } from 'lucide-react';
import { cn } from '@/utils/cn';

interface CheckboxProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'size'> {
  label?: string;
  description?: string;
  error?: string;
  size?: 'sm' | 'md' | 'lg';
  indeterminate?: boolean;
}

const sizeMap = {
  sm: { box: 'h-3.5 w-3.5', icon: 10, text: 'text-sm' },
  md: { box: 'h-4  w-4', icon: 11, text: 'text-sm' },
  lg: { box: 'h-5  w-5', icon: 13, text: 'text-base' },
};

export const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(
  ({ label, description, error, size = 'md', indeterminate, className, id, ...props }, ref) => {
    const inputId = id ?? label?.toLowerCase().replace(/\s+/g, '-');
    const s = sizeMap[size];

    return (
      <div className={cn('flex items-start gap-2.5', className)}>
        <div className="relative flex-shrink-0 mt-px">
          <input
            ref={(el) => {
              if (el) el.indeterminate = indeterminate ?? false;
              if (typeof ref === 'function') ref(el);
              else if (ref) ref.current = el;
            }}
            type="checkbox"
            id={inputId}
            className="sr-only peer"
            aria-invalid={Boolean(error)}
            {...props}
          />
          <div
            className={cn(
              s.box,
              'rounded flex items-center justify-center border-2 transition-colors duration-150 cursor-pointer',
              'border-surface-300 bg-white dark:border-surface-600 dark:bg-surface-800',
              'peer-checked:bg-primary-500 peer-checked:border-primary-500',
              'peer-indeterminate:bg-primary-500 peer-indeterminate:border-primary-500',
              'peer-focus-visible:ring-2 peer-focus-visible:ring-primary-500 peer-focus-visible:ring-offset-1',
              'peer-disabled:opacity-50 peer-disabled:cursor-not-allowed',
              error && 'border-error peer-checked:bg-error peer-checked:border-error',
            )}
            aria-hidden
            onClick={() => {
              const el = document.getElementById(inputId ?? '') as HTMLInputElement | null;
              el?.click();
            }}
          >
            <Check
              size={s.icon}
              className="hidden peer-checked:block text-white stroke-[3]"
              style={{ display: props.checked ? 'block' : 'none' }}
            />
            {indeterminate && <span className="block h-0.5 w-2/3 bg-white rounded-full" />}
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
        {error && <p className="text-xs text-error mt-0.5">{error}</p>}
      </div>
    );
  },
);
Checkbox.displayName = 'Checkbox';
