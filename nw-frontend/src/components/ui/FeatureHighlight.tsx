import React from 'react';
import { LucideIcon } from 'lucide-react';

interface FeatureHighlightProps {
  icon?: LucideIcon;
  title: string;
  description: string;
  details?: string[];
  image?: string;
  imageAlt?: string;
  reversed?: boolean;
  highlighted?: boolean;
  className?: string;
}

export const FeatureHighlight: React.FC<FeatureHighlightProps> = ({
  icon: Icon,
  title,
  description,
  details,
  image,
  imageAlt,
  reversed = false,
  highlighted = false,
  className = '',
}) => {
  const content = (
    <div className={`flex flex-col gap-8 lg:grid lg:grid-cols-2 lg:gap-12 ${className}`}>
      {/* Text Content */}
      <div className={`flex flex-col justify-center space-y-6 ${reversed ? 'lg:order-2' : ''}`}>
        {Icon && (
          <div className="inline-flex w-fit rounded-3xl bg-primary-100 p-4 text-primary-600">
            <Icon className="h-7 w-7" />
          </div>
        )}

        <div>
          <h2 className="text-3xl font-bold text-surface-950">{title}</h2>
          <p className="mt-4 text-lg leading-8 text-surface-600">{description}</p>
        </div>

        {details && details.length > 0 && (
          <ul className="space-y-3">
            {details.map((detail, idx) => (
              <li key={idx} className="flex items-start gap-3 text-surface-700">
                <span className="mt-2 h-2 w-2 rounded-full bg-primary-600 flex-shrink-0" />
                <span>{detail}</span>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Image/Visual */}
      {image && (
        <div className={`flex items-center justify-center ${reversed ? 'lg:order-1' : ''}`}>
          <div className={`rounded-[2rem] overflow-hidden shadow-lg ${highlighted ? 'ring-2 ring-primary-200' : ''}`}>
            <img src={image} alt={imageAlt || title} className="w-full h-auto object-cover" />
          </div>
        </div>
      )}
    </div>
  );

  return highlighted ? (
    <div className="rounded-[2rem] border border-primary-200 bg-gradient-to-br from-primary-50 to-primary-100 p-8 sm:p-12">
      {content}
    </div>
  ) : (
    <div className="rounded-[2rem] border border-surface-200 bg-white p-8 sm:p-12 shadow-sm">
      {content}
    </div>
  );
};

export default FeatureHighlight;
