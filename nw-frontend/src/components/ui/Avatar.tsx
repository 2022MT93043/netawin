import { type HTMLAttributes } from 'react';
import { cn } from '@/utils/cn';
import { getInitials } from '@/utils/format';

type AvatarSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl';
type AvatarColor = 'primary' | 'secondary' | 'accent' | 'surface';

const sizeClasses: Record<AvatarSize, { wrapper: string; text: string }> = {
  xs: { wrapper: 'h-6  w-6', text: 'text-[10px]' },
  sm: { wrapper: 'h-8  w-8', text: 'text-xs' },
  md: { wrapper: 'h-10 w-10', text: 'text-sm' },
  lg: { wrapper: 'h-12 w-12', text: 'text-base' },
  xl: { wrapper: 'h-16 w-16', text: 'text-xl' },
};

const colorClasses: Record<AvatarColor, string> = {
  primary: 'bg-primary-500 text-white',
  secondary: 'bg-secondary-500 text-white',
  accent: 'bg-accent-500 text-white',
  surface: 'bg-surface-200 text-surface-700 dark:bg-surface-700 dark:text-surface-200',
};

interface AvatarProps extends HTMLAttributes<HTMLDivElement> {
  name?: string;
  src?: string;
  alt?: string;
  size?: AvatarSize;
  color?: AvatarColor;
  shape?: 'circle' | 'square';
}

export function Avatar({
  name,
  src,
  alt,
  size = 'md',
  color = 'primary',
  shape = 'circle',
  className,
  ...props
}: AvatarProps) {
  const { wrapper, text } = sizeClasses[size];
  const radius = shape === 'circle' ? 'rounded-full' : 'rounded-brand';

  return (
    <div
      className={cn(
        wrapper,
        radius,
        'flex flex-shrink-0 items-center justify-center overflow-hidden font-semibold select-none',
        !src && colorClasses[color],
        className,
      )}
      {...props}
    >
      {src ? (
        <img src={src} alt={alt ?? name ?? ''} className="h-full w-full object-cover" />
      ) : (
        <span className={text}>{name ? getInitials(name) : '?'}</span>
      )}
    </div>
  );
}

// ── Avatar group (stacked) ────────────────────────────────────────────────────

interface AvatarGroupProps {
  items: { name: string; src?: string }[];
  max?: number;
  size?: AvatarSize;
}

export function AvatarGroup({ items, max = 3, size = 'sm' }: AvatarGroupProps) {
  const visible = items.slice(0, max);
  const overflow = items.length - max;
  const { wrapper, text } = sizeClasses[size];

  return (
    <div className="flex -space-x-2">
      {visible.map((item, i) => (
        <Avatar
          key={i}
          name={item.name}
          src={item.src}
          size={size}
          title={item.name}
          className="ring-2 ring-white dark:ring-surface-800"
        />
      ))}
      {overflow > 0 && (
        <div
          className={cn(
            wrapper,
            'rounded-full flex items-center justify-center bg-surface-200 dark:bg-surface-700 ring-2 ring-white dark:ring-surface-800 font-semibold text-surface-600 dark:text-surface-300',
            text,
          )}
          title={`+${overflow} more`}
        >
          +{overflow}
        </div>
      )}
    </div>
  );
}
