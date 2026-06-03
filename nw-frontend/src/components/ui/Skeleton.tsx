import { cn } from '@/utils/cn';

interface SkeletonProps {
  className?: string;
  variant?: 'default' | 'card' | 'text' | 'avatar' | 'table-row';
}

/**
 * Branded Skeleton loader using the NetaWin surface palette.
 * Uses animate-pulse for the loading effect.
 */
export function Skeleton({ className, variant = 'default' }: SkeletonProps) {
  const variants = {
    // Using surface-800 (#1E2A3A) as the base for skeletons
    default: 'h-12 bg-[#1E2A3A] animate-pulse rounded',
    card: 'h-48 bg-[#1E2A3A] animate-pulse rounded-brand-lg',
    text: 'h-4 bg-[#1E2A3A] animate-pulse rounded w-3/4',
    avatar: 'h-12 w-12 bg-[#1E2A3A] animate-pulse rounded-full',
    'table-row': 'h-12 bg-[#1E2A3A] animate-pulse rounded',
  };

  return (
    <div
      className={cn(variants[variant], className)}
      data-testid="skeleton-loader"
      aria-hidden="true"
    />
  );
}

/**
 * Preset for a branded card loading state
 */
export function CardSkeleton() {
  return (
    <div className="space-y-4 p-5 bg-[#1E2A3A]/40 border border-white/5 rounded-brand-lg">
      <Skeleton variant="avatar" className="mb-2" />
      <Skeleton variant="text" className="w-1/2" />
      <div className="space-y-2">
        <Skeleton variant="text" className="w-full" />
        <Skeleton variant="text" className="w-full" />
        <Skeleton variant="text" className="w-2/3" />
      </div>
      <div className="flex gap-2 pt-2">
        <Skeleton className="h-9 w-24" />
        <Skeleton className="h-9 w-24" />
      </div>
    </div>
  );
}

export function ListSkeleton({ count = 5 }: { count?: number }) {
  return (
    <div className="space-y-3">
      {Array.from({ length: count }).map((_, i) => (
        <Skeleton key={i} variant="table-row" className="w-full" />
      ))}
    </div>
  );
}

export function TableSkeleton({ rows = 5 }: { rows?: number }) {
  return (
    <div className="space-y-3">
      {Array.from({ length: rows }).map((_, i) => (
        <Skeleton key={i} variant="table-row" className="w-full" />
      ))}
    </div>
  );
}

export function PageSkeleton() {
  return (
    <div className="p-6 space-y-6">
      <Skeleton className="h-8 w-64" />
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <CardSkeleton />
        <CardSkeleton />
        <CardSkeleton />
      </div>
      <ListSkeleton count={8} />
    </div>
  );
}
