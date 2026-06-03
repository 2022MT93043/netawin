import { type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight, Home } from 'lucide-react';
import { cn } from '@/utils/cn';

export interface BreadcrumbItem {
  label: string;
  to?: string;
  icon?: ReactNode;
}

interface BreadcrumbProps {
  items: BreadcrumbItem[];
  /** Show home icon as first crumb */
  showHome?: boolean;
  homeHref?: string;
  separator?: ReactNode;
  className?: string;
}

export function Breadcrumb({
  items,
  showHome,
  homeHref = '/dashboard',
  separator = (
    <ChevronRight size={13} className="flex-shrink-0 text-surface-300 dark:text-surface-600" />
  ),
  className,
}: BreadcrumbProps) {
  const all: BreadcrumbItem[] = showHome
    ? [{ label: 'Home', to: homeHref, icon: <Home size={13} /> }, ...items]
    : items;

  return (
    <nav
      aria-label="Breadcrumb"
      className={cn('flex items-center flex-wrap gap-1 text-xs', className)}
    >
      {all.map((item, i) => {
        const isLast = i === all.length - 1;
        return (
          <span key={i} className="flex items-center gap-1">
            {i > 0 && separator}
            {item.to && !isLast ? (
              <Link
                to={item.to}
                className="flex items-center gap-1 text-surface-400 hover:text-primary-500 transition-colors"
              >
                {item.icon}
                {item.label}
              </Link>
            ) : (
              <span
                className={cn(
                  'flex items-center gap-1',
                  isLast
                    ? 'font-medium text-surface-600 dark:text-surface-300'
                    : 'text-surface-400',
                )}
                aria-current={isLast ? 'page' : undefined}
              >
                {item.icon}
                {item.label}
              </span>
            )}
          </span>
        );
      })}
    </nav>
  );
}
