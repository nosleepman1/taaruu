'use client';

import * as React from 'react';
import { cn } from '@/shared/lib/cn';
import { TactileButton } from './tactile-button';

export interface FormStep {
  readonly id: string;
  readonly title: string;
  readonly description?: string;
  readonly validate?: () => Promise<boolean> | boolean;
  readonly content: React.ReactNode;
}

export interface MultiStepFormProps {
  readonly steps: readonly FormStep[];
  readonly onSubmit: () => Promise<void> | void;
  readonly submitLabel?: string;
  readonly isSubmitting?: boolean;
  readonly className?: string;
}

export function MultiStepForm({
  steps,
  onSubmit,
  submitLabel = 'Complete',
  isSubmitting = false,
  className,
}: MultiStepFormProps) {
  const [stepIndex, setStepIndex] = React.useState(0);
  const currentStep = steps[stepIndex];

  if (!currentStep) return null;

  const isFirst = stepIndex === 0;
  const isLast = stepIndex === steps.length - 1;
  const progressPercent = Math.round(((stepIndex + 1) / steps.length) * 100);

  async function handleNext() {
    if (!currentStep) return;
    const valid = currentStep.validate ? await currentStep.validate() : true;
    if (!valid) return;

    if (isLast) {
      await onSubmit();
      return;
    }
    setStepIndex((prev) => Math.min(prev + 1, steps.length - 1));
  }

  function handleBack() {
    setStepIndex((prev) => Math.max(prev - 1, 0));
  }

  return (
    <div className={cn('space-y-6', className)}>
      <div className="space-y-2">
        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <span className="font-medium text-foreground">{currentStep.title}</span>
          <span className="tabular-nums">
            Step {stepIndex + 1} of {steps.length}
          </span>
        </div>
        <div
          className="h-1.5 w-full overflow-hidden rounded-full bg-muted"
          role="progressbar"
          aria-valuenow={progressPercent}
          aria-valuemin={0}
          aria-valuemax={100}
        >
          <div
            className="h-full rounded-full bg-primary transition-[width] duration-200 ease-out motion-reduce:transition-none"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
        {currentStep.description ? (
          <p className="text-sm text-muted-foreground text-pretty">{currentStep.description}</p>
        ) : null}
      </div>

      <div className="min-h-[140px]">{currentStep.content}</div>

      <div className="flex items-center justify-between gap-3 pt-2">
        <TactileButton variant="secondary" onClick={handleBack} disabled={isFirst || isSubmitting}>
          Back
        </TactileButton>
        <TactileButton variant="primary" onClick={handleNext} isLoading={isSubmitting}>
          {isLast ? submitLabel : 'Continue'}
        </TactileButton>
      </div>
    </div>
  );
}
