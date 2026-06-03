import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';

interface AuthLayoutProps {
  title: string;
  subtitle?: string;
  children: ReactNode;
  /** Small text + link below the card */
  footer?: ReactNode;
}

export function AuthLayout({ title, subtitle, children, footer }: AuthLayoutProps) {
  return (
    <div className="min-h-screen flex items-center justify-center bg-brand px-4 py-12">
      <div className="w-full max-w-md space-y-8 animate-slide-up">
        {/* Brand */}
        <div className="text-center">
          <Link to="/auth/login" className="inline-block">
            <h1 className="text-3xl font-bold text-primary-900 dark:text-white">
              Neta<span className="text-secondary-500">Win</span>
            </h1>
          </Link>
          <p className="mt-1 text-sm text-surface-500">Campaign Management Platform</p>
        </div>

        {/* Card */}
        <div className="rounded-brand-xl bg-white dark:bg-surface-800 p-8 shadow-modal">
          <div className="mb-6">
            <h2 className="text-xl font-semibold text-surface-800 dark:text-surface-100">
              {title}
            </h2>
            {subtitle && <p className="mt-1 text-sm text-surface-500">{subtitle}</p>}
          </div>
          {children}
        </div>

        {/* Footer link */}
        {footer && <p className="text-center text-sm text-surface-500">{footer}</p>}
      </div>
    </div>
  );
}
