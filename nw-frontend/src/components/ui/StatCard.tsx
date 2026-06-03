import React from 'react';
import { LucideIcon } from 'lucide-react';

interface StatCardProps {
  icon?: LucideIcon;
  label: string;
  value: string | number;
  suffix?: string;
  trend?: 'up' | 'down';
  trendValue?: string;
  description?: string;
  variant?: 'default' | 'primary' | 'success' | 'accent';
  className?: string;
}

const variantClasses = {
  default: 'bg-white border-surface-200 text-surface-900',
  primary: 'bg-primary-50 border-primary-200 text-primary-900',
  success: 'bg-green-50 border-green-200 text-green-900',
  accent: 'bg-accent-50 border-accent-200 text-accent-900',
};

export const StatCard: React.FC<StatCardProps> = ({
  icon: Icon,
  label,
  value,
  suffix,
  trend,
  trendValue,
  description,
  variant = 'default',
  className = '',
}) => {
  return (
    <div
      className={`rounded-[1.75rem] border p-6 shadow-sm transition hover:shadow-md ${variantClasses[variant]} ${className}`}
    >
      {/* Header with Icon */}
      {Icon && (
        <div className={`inline-flex h-10 w-10 items-center justify-center rounded-2xl ${
          variant === 'default'
            ? 'bg-surface-100'
            : variant === 'primary'
            ? 'bg-primary-100'
            : variant === 'success'
            ? 'bg-green-100'
            : 'bg-accent-100'
        }`}>
          <Icon className={`h-5 w-5 ${
            variant === 'default'
              ? 'text-surface-600'
              : variant === 'primary'
              ? 'text-primary-600'
              : variant === 'success'
              ? 'text-green-600'
              : 'text-accent-600'
          }`} />
        </div>
      )}

      {/* Value */}
      <div className="mt-4 flex items-baseline gap-2">
        <p className="text-3xl font-bold">{value}</p>
        {suffix && <p className="text-sm font-semibold opacity-75">{suffix}</p>}
      </div>

      {/* Trend */}
      {trend && trendValue && (
        <div className={`mt-2 inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold ${
          trend === 'up'
            ? 'bg-green-100 text-green-700'
            : 'bg-red-100 text-red-700'
        }`}>
          <span>{trend === 'up' ? '↑' : '↓'}</span>
          {trendValue}
        </div>
      )}

      {/* Label */}
      <p className="mt-3 text-sm font-medium opacity-90">{label}</p>

      {/* Description */}
      {description && (
        <p className="mt-2 text-xs opacity-70">{description}</p>
      )}
    </div>
  );
};

export default StatCard;
