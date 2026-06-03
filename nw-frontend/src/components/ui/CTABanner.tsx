import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

interface CTABannerProps {
  title: string;
  subtitle?: string;
  primaryButtonLabel?: string;
  primaryButtonTo?: string;
  secondaryButtonLabel?: string;
  secondaryButtonTo?: string;
  highlight?: boolean;
  background?: 'primary' | 'gradient' | 'white';
  className?: string;
}

const bgClasses = {
  primary: 'bg-primary-600',
  gradient: 'bg-gradient-to-r from-primary-600 to-accent-600',
  white: 'bg-white border border-surface-200',
};

const textColorClasses = {
  primary: 'text-white',
  gradient: 'text-white',
  white: 'text-surface-950',
};

export const CTABanner: React.FC<CTABannerProps> = ({
  title,
  subtitle,
  primaryButtonLabel = 'Get started',
  primaryButtonTo = '/register',
  secondaryButtonLabel,
  secondaryButtonTo,
  highlight = true,
  background = 'primary',
  className = '',
}) => {
  return (
    <div
      className={`relative overflow-hidden rounded-[2rem] p-8 sm:p-12 shadow-lg ${bgClasses[background]} ${className}`}
    >
      {/* Decorative background elements */}
      {(background === 'primary' || background === 'gradient') && (
        <>
          <div className="absolute top-0 right-0 -mr-20 -mt-20 h-40 w-40 rounded-full bg-white/10 blur-3xl" />
          <div className="absolute bottom-0 left-0 -ml-20 -mb-20 h-40 w-40 rounded-full bg-white/10 blur-3xl" />
        </>
      )}

      {/* Content */}
      <div className="relative space-y-6">
        <div>
          <h2 className={`text-3xl sm:text-4xl font-bold ${textColorClasses[background]}`}>{title}</h2>
          {subtitle && (
            <p
              className={`mt-3 text-lg ${
                background === 'white' ? 'text-surface-600' : 'text-white/90'
              }`}
            >
              {subtitle}
            </p>
          )}
        </div>

        {/* Buttons */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <Link
            to={primaryButtonTo}
            className={`inline-flex items-center justify-center gap-2 rounded-full px-6 py-3 text-base font-semibold transition ${
              background === 'white'
                ? 'bg-primary-600 text-white hover:bg-primary-700'
                : 'bg-white text-primary-600 hover:bg-primary-50'
            }`}
          >
            {primaryButtonLabel}
            <ArrowRight className="h-4 w-4" />
          </Link>

          {secondaryButtonLabel && secondaryButtonTo && (
            <Link
              to={secondaryButtonTo}
              className={`inline-flex items-center justify-center rounded-full px-6 py-3 text-base font-semibold transition ${
                background === 'white'
                  ? 'border border-surface-300 text-surface-900 hover:bg-surface-100'
                  : 'border border-white/30 text-white hover:bg-white/10'
              }`}
            >
              {secondaryButtonLabel}
            </Link>
          )}
        </div>

        {highlight && (
          <p
            className={`text-sm font-medium ${
              background === 'white' ? 'text-primary-600' : 'text-primary-100'
            }`}
          >
            ✓ No credit card required to get started
          </p>
        )}
      </div>
    </div>
  );
};

export default CTABanner;
