import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, LucideIcon } from 'lucide-react';

interface HeroSectionProps {
  badge?: string;
  title: string;
  subtitle?: string;
  description?: string;
  primaryButtonLabel?: string;
  primaryButtonTo?: string;
  secondaryButtonLabel?: string;
  secondaryButtonTo?: string;
  image?: string;
  imageAlt?: string;
  stats?: Array<{ label: string; value: string | number }>;
  features?: Array<{ icon: LucideIcon; label: string }>;
  className?: string;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  badge,
  title,
  subtitle,
  description,
  primaryButtonLabel = 'Get started',
  primaryButtonTo = '/register',
  secondaryButtonLabel = 'Learn more',
  secondaryButtonTo = '/about',
  image,
  imageAlt,
  stats,
  features,
  className = '',
}) => {
  return (
    <div className={`relative overflow-hidden py-12 sm:py-20 ${className}`}>
      {/* Background decoration */}
      <div className="absolute inset-0 -z-10">
        <div className="absolute top-0 right-1/4 h-64 w-64 rounded-full bg-primary-100/20 blur-3xl" />
        <div className="absolute bottom-0 left-1/4 h-64 w-64 rounded-full bg-accent-100/20 blur-3xl" />
      </div>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-2 lg:items-center">
          {/* Left Content */}
          <div className="space-y-8">
            {/* Badge */}
            {badge && (
              <div className="inline-flex items-center gap-3 rounded-full bg-primary-50 px-4 py-2 text-sm font-semibold uppercase tracking-[0.28em] text-primary-700 shadow-sm">
                <span className="h-2 w-2 rounded-full bg-primary-600" />
                {badge}
              </div>
            )}

            {/* Title */}
            <div className="space-y-4">
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-surface-950">
                {title}
              </h1>
              {subtitle && (
                <p className="text-xl sm:text-2xl font-semibold text-primary-600">{subtitle}</p>
              )}
            </div>

            {/* Description */}
            {description && (
              <p className="max-w-2xl text-lg leading-8 text-surface-600">{description}</p>
            )}

            {/* CTA Buttons */}
            <div className="flex flex-col gap-3 sm:flex-row">
              <Link
                to={primaryButtonTo}
                className="inline-flex items-center justify-center gap-2 rounded-full bg-primary-600 px-8 py-4 text-base font-semibold text-white transition hover:bg-primary-700"
              >
                {primaryButtonLabel}
                <ArrowRight className="h-5 w-5" />
              </Link>
              {secondaryButtonLabel && secondaryButtonTo && (
                <Link
                  to={secondaryButtonTo}
                  className="inline-flex items-center justify-center rounded-full border border-surface-300 bg-white px-8 py-4 text-base font-semibold text-surface-900 transition hover:bg-surface-50"
                >
                  {secondaryButtonLabel}
                </Link>
              )}
            </div>

            {/* Stats */}
            {stats && stats.length > 0 && (
              <div className="grid gap-4 sm:grid-cols-3 pt-4">
                {stats.map((stat, idx) => (
                  <div key={idx} className="rounded-2xl bg-white/60 backdrop-blur border border-surface-200 p-4 shadow-sm">
                    <p className="text-2xl sm:text-3xl font-bold text-surface-950">{stat.value}</p>
                    <p className="mt-1 text-sm text-surface-600">{stat.label}</p>
                  </div>
                ))}
              </div>
            )}

            {/* Features */}
            {features && features.length > 0 && (
              <div className="grid gap-3 sm:grid-cols-2 pt-4">
                {features.map((feature, idx) => {
                  const Icon = feature.icon;
                  return (
                    <div key={idx} className="flex items-center gap-3">
                      <div className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-primary-100 text-primary-600">
                        <Icon className="h-5 w-5" />
                      </div>
                      <span className="text-sm font-medium text-surface-700">{feature.label}</span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Right Image */}
          {image && (
            <div className="relative">
              <div className="rounded-[2rem] overflow-hidden shadow-2xl">
                <img
                  src={image}
                  alt={imageAlt || title}
                  className="w-full h-auto object-cover"
                />
              </div>
              {/* Decorative rings */}
              <div className="absolute inset-0 -z-10 rounded-[2rem] ring-2 ring-primary-200/50 transform scale-105" />
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default HeroSection;
