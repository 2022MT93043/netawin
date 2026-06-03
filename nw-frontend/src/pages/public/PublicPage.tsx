import { ReactNode } from 'react';
import { Link } from 'react-router-dom';

interface PublicPageProps {
  title: string;
  description?: string;
  ctaLabel?: string;
  ctaTo?: string;
  children?: ReactNode;
}

export function PublicPage({
  title,
  description,
  ctaLabel = 'Get started',
  ctaTo = '/register',
  children,
}: PublicPageProps) {
  return (
    <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="space-y-10 overflow-hidden rounded-[2rem] border border-surface-200 bg-white p-8 shadow-xl shadow-surface-200/10 sm:p-12">
        <div className="space-y-6">
          <div className="inline-flex items-center gap-2 rounded-full bg-primary-50 px-4 py-1 text-xs font-semibold uppercase tracking-[0.35em] text-primary-700 shadow-sm">
            <span className="h-2 w-2 rounded-full bg-primary-600" /> Public portal
          </div>
          <div className="space-y-4">
            <h1 className="text-3xl font-semibold tracking-tight text-surface-950 sm:text-4xl">{title}</h1>
            {description ? (
              <p className="max-w-3xl text-base leading-8 text-surface-600">{description}</p>
            ) : null}
          </div>
        </div>

        <div className="space-y-8">{children}</div>

        {ctaTo ? (
          <div className="mt-6">
            <Link
              to={ctaTo}
              className="inline-flex items-center justify-center rounded-full bg-primary-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-primary-500"
            >
              {ctaLabel}
            </Link>
          </div>
        ) : null}
      </div>
    </section>
  );
}
