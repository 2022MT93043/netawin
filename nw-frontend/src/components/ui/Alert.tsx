import { type ReactNode } from 'react';
import { CheckCircle, AlertTriangle, XCircle, Info, X } from 'lucide-react';
import { cn } from '@/utils/cn';

type AlertVariant = 'success' | 'warning' | 'error' | 'info';

const variantConfig: Record<
  AlertVariant,
  {
    icon: typeof Info;
    containerClass: string;
    iconClass: string;
    titleClass: string;
    bodyClass: string;
  }
> = {
  success: {
    icon: CheckCircle,
    containerClass: 'bg-success-light border-success/30 dark:bg-success/10 dark:border-success/30',
    iconClass: 'text-success',
    titleClass: 'text-success-dark',
    bodyClass: 'text-success-dark/80',
  },
  warning: {
    icon: AlertTriangle,
    containerClass: 'bg-warning-light border-warning/30 dark:bg-warning/10 dark:border-warning/30',
    iconClass: 'text-warning-dark',
    titleClass: 'text-warning-dark',
    bodyClass: 'text-warning-dark/80',
  },
  error: {
    icon: XCircle,
    containerClass: 'bg-error-light border-error/30 dark:bg-error/10 dark:border-error/30',
    iconClass: 'text-error-dark',
    titleClass: 'text-error-dark',
    bodyClass: 'text-error-dark/80',
  },
  info: {
    icon: Info,
    containerClass: 'bg-info-light border-info/30 dark:bg-info/10 dark:border-info/30',
    iconClass: 'text-info-dark',
    titleClass: 'text-info-dark',
    bodyClass: 'text-info-dark/80',
  },
};

interface AlertProps {
  variant?: AlertVariant;
  title?: string;
  description?: ReactNode;
  children?: ReactNode;
  onClose?: () => void;
  className?: string;
  /** Show just the icon + message inline, no border box */
  inline?: boolean;
}

export function Alert({
  variant = 'info',
  title,
  description,
  children,
  onClose,
  className,
  inline,
}: AlertProps) {
  const cfg = variantConfig[variant];
  const Icon = cfg.icon;

  if (inline) {
    return (
      <span className={cn('inline-flex items-center gap-1.5 text-sm', cfg.iconClass, className)}>
        <Icon size={14} className="flex-shrink-0" />
        <span>{children}</span>
      </span>
    );
  }

  return (
    <div
      role="alert"
      className={cn('flex gap-3 rounded-brand-lg border p-4', cfg.containerClass, className)}
    >
      <Icon size={18} className={cn('flex-shrink-0 mt-0.5', cfg.iconClass)} />
      <div className="flex-1 min-w-0">
        {title && <p className={cn('text-sm font-semibold', cfg.titleClass)}>{title}</p>}
        {description && (
          <div className={cn('text-sm', title && 'mt-0.5', cfg.bodyClass)}>{description}</div>
        )}
        {children && (
          <div className={cn('text-sm', (title || description) && 'mt-0.5', cfg.bodyClass)}>
            {children}
          </div>
        )}
      </div>
      {onClose && (
        <button
          onClick={onClose}
          className={cn('flex-shrink-0 rounded transition-opacity hover:opacity-60', cfg.iconClass)}
          aria-label="Dismiss alert"
        >
          <X size={16} />
        </button>
      )}
    </div>
  );
}
