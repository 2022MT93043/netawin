import React from 'react';
import { Star } from 'lucide-react';

export interface TestimonialData {
  id: string | number;
  quote: string;
  author: string;
  role: string;
  organization?: string;
  avatar?: string;
  rating?: number;
}

interface TestimonialCardProps {
  testimonial: TestimonialData;
  className?: string;
}

export const TestimonialCard: React.FC<TestimonialCardProps> = ({
  testimonial,
  className = '',
}) => {
  return (
    <div className={`rounded-[1.75rem] border border-surface-200 bg-white p-8 shadow-sm transition hover:shadow-md ${className}`}>
      {/* Rating Stars */}
      {testimonial.rating && (
        <div className="flex gap-1 mb-4">
          {Array.from({ length: 5 }).map((_, i) => (
            <Star
              key={i}
              className={`h-4 w-4 ${i < testimonial.rating! ? 'fill-amber-400 text-amber-400' : 'text-surface-300'}`}
            />
          ))}
        </div>
      )}

      {/* Quote */}
      <blockquote className="text-base leading-7 text-surface-700 italic">"{testimonial.quote}"</blockquote>

      {/* Author Info */}
      <div className="mt-6 flex items-center gap-4">
        {testimonial.avatar && (
          <img
            src={testimonial.avatar}
            alt={testimonial.author}
            className="h-12 w-12 rounded-full object-cover bg-primary-100"
          />
        )}
        <div>
          <p className="font-semibold text-surface-900">{testimonial.author}</p>
          <p className="text-sm text-surface-600">
            {testimonial.role}
            {testimonial.organization && ` at ${testimonial.organization}`}
          </p>
        </div>
      </div>
    </div>
  );
};

export default TestimonialCard;
