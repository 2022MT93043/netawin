import { WifiOff } from 'lucide-react';
import { cn } from '@/utils/cn';

interface OfflineBannerProps {
  className?: string;
}

export function OfflineBanner({ className }: OfflineBannerProps) {
  return (
    <div
      role="alert"
      aria-live="assertive"
      className={cn(
        'flex items-center justify-center gap-2 px-4 py-2',
        'bg-warning/10 border-b border-warning/20',
        'text-warning text-sm font-medium',
        className,
      )}
    >
      <WifiOff size={15} aria-hidden="true" className="shrink-0" />
      <span>You&apos;re offline — changes will sync when your connection returns.</span>
    </div>
  );
}
