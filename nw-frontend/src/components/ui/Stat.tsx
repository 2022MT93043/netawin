import { type ReactNode } from 'react';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';
import { cn } from '@/utils/cn';

type TrendDir = 'up' | 'down' | 'neutral';

interface StatProps {
  label: string;
  value: string | number;
  /** e.g. "+12%" */
  trend?: string;
  trendDir?: TrendDir;
  icon?: ReactNode;
  /** Colour of the icon background */
  iconColor?: string;
  className?: string;
}

const trendConfig: Record<TrendDir, { Icon: typeof TrendingUp; className: string }> = {
  up: { Icon: TrendingUp, className: 'text-success' },
  down: { Icon: TrendingDown, className: 'text-error' },
  neutral: { Icon: Minus, className: 'text-surface-400' },
};

export function Stat({
  label,
  value,
  trend,
  trendDir = 'neutral',
  icon,
  iconColor = 'bg-primary-500',
  className,
}: StatProps) {
  const TrendIcon = trend ? trendConfig[trendDir].Icon : null;

  return (
    <div
      className={cn(
        'rounded-brand-lg border border-surface-200 dark:border-surface-700 bg-white dark:bg-surface-800 p-5',
        className,
      )}
    >
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="text-sm text-surface-500 truncate">{label}</p>
          <p className="mt-1 text-2xl font-bold text-surface-800 dark:text-surface-100 tabular-nums">
            {value}
          </p>
          {trend && TrendIcon && (
            <p
              className={cn(
                'mt-1 flex items-center gap-1 text-xs font-medium',
                trendConfig[trendDir].className,
              )}
            >
              <TrendIcon size={12} />
              {trend}
            </p>
          )}
        </div>
        {icon && (
          <div
            className={cn(
              'flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-brand-lg text-white',
              iconColor,
            )}
          >
            {icon}
          </div>
        )}
      </div>
    </div>
  );
}

// ── StatGrid ──────────────────────────────────────────────────────────────────

interface StatGridProps {
  children: ReactNode;
  cols?: 2 | 3 | 4;
  className?: string;
}

export function StatGrid({ children, cols = 4, className }: StatGridProps) {
  return (
    <div
      className={cn(
        'grid grid-cols-1 gap-4',
        cols === 2 && 'sm:grid-cols-2',
        cols === 3 && 'sm:grid-cols-2 lg:grid-cols-3',
        cols === 4 && 'sm:grid-cols-2 lg:grid-cols-4',
        className,
      )}
    >
      {children}
    </div>
  );
}
