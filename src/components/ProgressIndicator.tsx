import React, { memo } from 'react';

interface ProgressIndicatorProps {
  steps: Array<{ id: string; title: string }>;
  currentStep: number;
  completedSteps: Set<number> | number[];
  progress: number;
  onStepClick: (step: number) => void;
  canProceedToStep: (step: number) => boolean;
}

export const ProgressIndicator = memo(function ProgressIndicator({
  steps,
  currentStep,
  completedSteps,
  progress,
  onStepClick,
  canProceedToStep,
}: ProgressIndicatorProps) {
  return (
    <div className="progress-indicator">
      <div className="progress-bar-container">
        <div className="progress-bar">
          <div
            className="progress-bar-fill"
            style={{ width: `${progress}%` }}
          />
        </div>
        <div className="progress-percentage">
          {Math.round(progress)}% Complete
        </div>
      </div>
      <div className="progress-steps">
        {steps.map((step, index) => {
          const isCompleted = Array.isArray(completedSteps)
            ? completedSteps.includes(index)
            : completedSteps.has(index);
          const isCurrent = index === currentStep;
          const canProceed = canProceedToStep(index);

          return (
            <button
              key={step.id}
              type="button"
              className={`progress-step ${isCurrent ? 'current' : ''} ${
                isCompleted ? 'completed' : ''
              } ${canProceed ? 'clickable' : 'disabled'}`}
              onClick={() => canProceed && onStepClick(index)}
              disabled={!canProceed}
            >
              <div className="progress-step-number">
                {isCompleted ? '✓' : index + 1}
              </div>
              <div className="progress-step-title">{step.title}</div>
            </button>
          );
        })}
      </div>
    </div>
  );
});

