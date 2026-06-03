import { Check } from 'lucide-react';
import { cn } from '@/utils/cn';

type StepStatus = 'complete' | 'current' | 'upcoming';

export interface Step {
  id: string | number;
  label: string;
  description?: string;
}

function getStatus(index: number, current: number): StepStatus {
  if (index < current) return 'complete';
  if (index === current) return 'current';
  return 'upcoming';
}

interface StepperProps {
  steps: Step[];
  /** 0-based index of the active step */
  current: number;
  orientation?: 'horizontal' | 'vertical';
  /** Show clickable steps — caller must handle navigation */
  onStepClick?: (index: number) => void;
  className?: string;
}

export function Stepper({
  steps,
  current,
  orientation = 'horizontal',
  onStepClick,
  className,
}: StepperProps) {
  return orientation === 'horizontal' ? (
    <HorizontalStepper
      steps={steps}
      current={current}
      onStepClick={onStepClick}
      className={className}
    />
  ) : (
    <VerticalStepper
      steps={steps}
      current={current}
      onStepClick={onStepClick}
      className={className}
    />
  );
}

// ── Horizontal ────────────────────────────────────────────────────────────────

function HorizontalStepper({ steps, current, onStepClick, className }: StepperProps) {
  return (
    <nav aria-label="Progress" className={cn('flex items-center', className)}>
      {steps.map((step, i) => {
        const status = getStatus(i, current);
        return (
          <div key={step.id} className={cn('flex items-center', i < steps.length - 1 && 'flex-1')}>
            {/* Step indicator */}
            <div className="flex flex-col items-center">
              <StepCircle
                index={i}
                status={status}
                onClick={onStepClick ? () => onStepClick(i) : undefined}
                clickable={Boolean(onStepClick && status !== 'upcoming')}
              />
              <div className="mt-1.5 text-center hidden sm:block">
                <p
                  className={cn(
                    'text-xs font-medium',
                    status === 'current' && 'text-primary-600 dark:text-primary-400',
                    status === 'complete' && 'text-surface-600 dark:text-surface-300',
                    status === 'upcoming' && 'text-surface-400',
                  )}
                >
                  {step.label}
                </p>
              </div>
            </div>

            {/* Connector */}
            {i < steps.length - 1 && (
              <div
                className={cn(
                  'flex-1 h-0.5 mx-2 mb-4',
                  status === 'complete' ? 'bg-primary-500' : 'bg-surface-200 dark:bg-surface-700',
                )}
              />
            )}
          </div>
        );
      })}
    </nav>
  );
}

// ── Vertical ──────────────────────────────────────────────────────────────────

function VerticalStepper({ steps, current, onStepClick, className }: StepperProps) {
  return (
    <nav aria-label="Progress" className={cn('flex flex-col', className)}>
      {steps.map((step, i) => {
        const status = getStatus(i, current);
        const isLast = i === steps.length - 1;
        return (
          <div key={step.id} className="flex gap-4">
            {/* Left column: circle + line */}
            <div className="flex flex-col items-center">
              <StepCircle
                index={i}
                status={status}
                onClick={onStepClick ? () => onStepClick(i) : undefined}
                clickable={Boolean(onStepClick && status !== 'upcoming')}
              />
              {!isLast && (
                <div
                  className={cn(
                    'flex-1 w-0.5 my-1',
                    status === 'complete' ? 'bg-primary-500' : 'bg-surface-200 dark:bg-surface-700',
                  )}
                />
              )}
            </div>

            {/* Right column: text */}
            <div className={cn('pb-6', isLast && 'pb-0')}>
              <p
                className={cn(
                  'text-sm font-medium',
                  status === 'current' && 'text-primary-600 dark:text-primary-400',
                  status === 'complete' && 'text-surface-600 dark:text-surface-300',
                  status === 'upcoming' && 'text-surface-400',
                )}
              >
                {step.label}
              </p>
              {step.description && (
                <p className="text-xs text-surface-400 mt-0.5">{step.description}</p>
              )}
            </div>
          </div>
        );
      })}
    </nav>
  );
}

// ── Step circle ───────────────────────────────────────────────────────────────

function StepCircle({
  index,
  status,
  onClick,
  clickable,
}: {
  index: number;
  status: StepStatus;
  onClick?: () => void;
  clickable?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={!clickable}
      className={cn(
        'flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full border-2 text-sm font-semibold transition-colors',
        'disabled:pointer-events-none',
        status === 'complete' && 'border-primary-500 bg-primary-500 text-white',
        status === 'current' && 'border-primary-500 bg-white dark:bg-surface-800 text-primary-600',
        status === 'upcoming' &&
          'border-surface-300 dark:border-surface-600 bg-white dark:bg-surface-800 text-surface-400',
        clickable && 'cursor-pointer hover:border-primary-400',
      )}
      aria-current={status === 'current' ? 'step' : undefined}
    >
      {status === 'complete' ? <Check size={14} strokeWidth={3} /> : <span>{index + 1}</span>}
    </button>
  );
}
