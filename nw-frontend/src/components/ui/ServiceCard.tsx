import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, LucideIcon } from 'lucide-react';

interface ServiceCardProps {
  title: string;
  description: string;
  slug: string;
  icon: LucideIcon;
  features?: string[];
  gradient?: boolean;
  className?: string;
}

export const ServiceCard: React.FC<ServiceCardProps> = ({
  title,
  description,
  slug,
  icon: Icon,
  features = [],
  gradient = false,
  className = '',
}) => {
  return (
    <Link
      to={slug}
      className={`group relative block h-full rounded-[1.75rem] border border-surface-200 p-6 shadow-sm transition hover:shadow-lg hover:-translate-y-1 ${
        gradient
          ? 'bg-gradient-to-br from-primary-50 to-primary-100 hover:from-primary-100 hover:to-primary-200'
          : 'bg-white hover:bg-surface-50'
      } ${className}`}
    >
      {/* Background accent */}
      <div className="absolute inset-0 rounded-[1.75rem] opacity-0 group-hover:opacity-100 transition pointer-events-none bg-gradient-to-br from-primary-500/5 to-transparent"></div>

      {/* Icon */}
      <div className="relative inline-flex h-14 w-14 items-center justify-center rounded-3xl bg-primary-100 text-primary-600 group-hover:bg-primary-200 transition">
        <Icon className="h-7 w-7" />
      </div>

      {/* Title */}
      <h3 className="relative mt-6 text-lg font-semibold text-surface-950 group-hover:text-primary-700 transition">
        {title}
      </h3>

      {/* Description */}
      <p className="relative mt-3 text-sm leading-6 text-surface-600 group-hover:text-surface-700 transition">
        {description}
      </p>

      {/* Features */}
      {features.length > 0 && (
        <ul className="relative mt-4 space-y-2">
          {features.map((feature, idx) => (
            <li key={idx} className="flex items-start gap-2 text-xs text-surface-600">
              <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-primary-400 flex-shrink-0" />
              {feature}
            </li>
          ))}
        </ul>
      )}

      {/* CTA */}
      <div className="relative mt-6 inline-flex items-center gap-2 text-sm font-semibold text-primary-600 group-hover:text-primary-700 transition">
        Learn more <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition" />
      </div>
    </Link>
  );
};

export default ServiceCard;
