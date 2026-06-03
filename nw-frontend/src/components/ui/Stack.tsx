import { type HTMLAttributes, type ReactNode } from 'react';
import { cn } from '@/utils/cn';

type SpacingSize = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 8 | 10 | 12 | 16;
type AlignItems = 'start' | 'center' | 'end' | 'stretch' | 'baseline';
type JustifyContent = 'start' | 'center' | 'end' | 'between' | 'around' | 'evenly';

const gapMap: Record<SpacingSize, string> = {
  0: 'gap-0',
  1: 'gap-1',
  2: 'gap-2',
  3: 'gap-3',
  4: 'gap-4',
  5: 'gap-5',
  6: 'gap-6',
  8: 'gap-8',
  10: 'gap-10',
  12: 'gap-12',
  16: 'gap-16',
};

const alignMap: Record<AlignItems, string> = {
  start: 'items-start',
  center: 'items-center',
  end: 'items-end',
  stretch: 'items-stretch',
  baseline: 'items-baseline',
};

const justifyMap: Record<JustifyContent, string> = {
  start: 'justify-start',
  center: 'justify-center',
  end: 'justify-end',
  between: 'justify-between',
  around: 'justify-around',
  evenly: 'justify-evenly',
};

// ── Stack (vertical) ──────────────────────────────────────────────────────────

interface StackProps extends HTMLAttributes<HTMLDivElement> {
  gap?: SpacingSize;
  align?: AlignItems;
  justify?: JustifyContent;
  children: ReactNode;
}

export function Stack({
  gap = 4,
  align = 'stretch',
  justify = 'start',
  className,
  children,
  ...props
}: StackProps) {
  return (
    <div
      className={cn('flex flex-col', gapMap[gap], alignMap[align], justifyMap[justify], className)}
      {...props}
    >
      {children}
    </div>
  );
}

// ── Inline (horizontal row) ───────────────────────────────────────────────────

interface InlineProps extends HTMLAttributes<HTMLDivElement> {
  gap?: SpacingSize;
  align?: AlignItems;
  justify?: JustifyContent;
  wrap?: boolean;
  children: ReactNode;
}

export function Inline({
  gap = 3,
  align = 'center',
  justify = 'start',
  wrap = true,
  className,
  children,
  ...props
}: InlineProps) {
  return (
    <div
      className={cn(
        'flex',
        wrap && 'flex-wrap',
        gapMap[gap],
        alignMap[align],
        justifyMap[justify],
        className,
      )}
      {...props}
    >
      {children}
    </div>
  );
}

// ── Grid ──────────────────────────────────────────────────────────────────────

interface GridProps extends HTMLAttributes<HTMLDivElement> {
  cols?: 1 | 2 | 3 | 4 | 5 | 6 | 12;
  gap?: SpacingSize;
  children: ReactNode;
}

const colsMap: Record<NonNullable<GridProps['cols']>, string> = {
  1: 'grid-cols-1',
  2: 'grid-cols-2',
  3: 'grid-cols-3',
  4: 'grid-cols-4',
  5: 'grid-cols-5',
  6: 'grid-cols-6',
  12: 'grid-cols-12',
};

export function Grid({ cols = 2, gap = 4, className, children, ...props }: GridProps) {
  return (
    <div className={cn('grid', colsMap[cols], gapMap[gap], className)} {...props}>
      {children}
    </div>
  );
}

// ── Container ─────────────────────────────────────────────────────────────────

interface ContainerProps extends HTMLAttributes<HTMLDivElement> {
  size?: 'sm' | 'md' | 'lg' | 'xl' | 'full';
  children: ReactNode;
}

const containerSizeMap: Record<NonNullable<ContainerProps['size']>, string> = {
  sm: 'max-w-2xl',
  md: 'max-w-4xl',
  lg: 'max-w-6xl',
  xl: 'max-w-7xl',
  full: 'max-w-full',
};

export function Container({ size = 'xl', className, children, ...props }: ContainerProps) {
  return (
    <div
      className={cn('mx-auto w-full px-4 sm:px-6', containerSizeMap[size], className)}
      {...props}
    >
      {children}
    </div>
  );
}
