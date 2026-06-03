import { createContext, useContext, type ReactNode } from 'react';
import { cn } from '@/utils/cn';

// ── Context ───────────────────────────────────────────────────────────────────

interface TabsCtx {
  value: string;
  onChange: (v: string) => void;
  variant: TabsVariant;
}
const Ctx = createContext<TabsCtx>({ value: '', onChange: () => {}, variant: 'underline' });

type TabsVariant = 'underline' | 'pills' | 'boxed';

// ── Root ──────────────────────────────────────────────────────────────────────

interface TabsProps {
  value: string;
  onChange: (value: string) => void;
  variant?: TabsVariant;
  children: ReactNode;
  className?: string;
}

export function Tabs({ value, onChange, variant = 'underline', children, className }: TabsProps) {
  return (
    <Ctx.Provider value={{ value, onChange, variant }}>
      <div className={className}>{children}</div>
    </Ctx.Provider>
  );
}

// ── Tab list ──────────────────────────────────────────────────────────────────

interface TabListProps {
  children: ReactNode;
  className?: string;
}

export function TabList({ children, className }: TabListProps) {
  const { variant } = useContext(Ctx);
  return (
    <div
      role="tablist"
      className={cn(
        'flex',
        variant === 'underline' && 'border-b border-surface-200 dark:border-surface-700 gap-0',
        variant === 'pills' && 'gap-1',
        variant === 'boxed' &&
          'gap-0 rounded-brand-lg border border-surface-200 dark:border-surface-700 bg-surface-100 dark:bg-surface-800 p-1',
        className,
      )}
    >
      {children}
    </div>
  );
}

// ── Tab ───────────────────────────────────────────────────────────────────────

interface TabProps {
  value: string;
  children: ReactNode;
  disabled?: boolean;
  className?: string;
}

export function Tab({ value, children, disabled, className }: TabProps) {
  const { value: active, onChange, variant } = useContext(Ctx);
  const isActive = active === value;

  return (
    <button
      role="tab"
      aria-selected={isActive}
      disabled={disabled}
      onClick={() => onChange(value)}
      className={cn(
        'text-sm font-medium transition-colors disabled:pointer-events-none disabled:opacity-40',
        variant === 'underline' &&
          cn(
            'px-4 py-2.5 border-b-2 -mb-px',
            isActive
              ? 'border-primary-500 text-primary-600 dark:text-primary-400'
              : 'border-transparent text-surface-500 hover:text-surface-700 dark:hover:text-surface-300',
          ),
        variant === 'pills' &&
          cn(
            'px-4 py-2 rounded-brand',
            isActive
              ? 'bg-primary-500 text-white'
              : 'text-surface-600 hover:bg-surface-100 dark:text-surface-300 dark:hover:bg-surface-700',
          ),
        variant === 'boxed' &&
          cn(
            'px-4 py-1.5 rounded flex-1 text-center',
            isActive
              ? 'bg-white dark:bg-surface-700 text-surface-800 dark:text-surface-100 shadow-sm'
              : 'text-surface-500 hover:text-surface-700 dark:hover:text-surface-200',
          ),
        className,
      )}
    >
      {children}
    </button>
  );
}

// ── Tab panel ─────────────────────────────────────────────────────────────────

interface TabPanelProps {
  value: string;
  children: ReactNode;
  className?: string;
}

export function TabPanel({ value, children, className }: TabPanelProps) {
  const { value: active } = useContext(Ctx);
  if (active !== value) return null;
  return (
    <div role="tabpanel" className={cn('animate-fade-in', className)}>
      {children}
    </div>
  );
}
