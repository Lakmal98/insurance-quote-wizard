import React, { useCallback, useEffect } from 'react';
import { useWizard } from '../hooks/useWizard';
import { WizardStep } from './WizardStep';
import { ProgressIndicator } from './ProgressIndicator';
import { QuoteDisplay } from './QuoteDisplay';
import { ReviewStep } from './ReviewStep';
import { useWizardStore } from '../store/wizardStore';

export function Wizard() {
  const {
    currentStep,
    visibleSteps,
    values,
    errors,
    touched,
    isValidating,
    calculatedQuote,
    progress,
    canUndo,
    canRedo,
    handleFieldChange,
    handleFieldBlur,
    nextStep,
    prevStep,
    goToStep,
    undo,
    redo,
    reset,
    canProceedToStep,
  } = useWizard();

  const { completedSteps } = useWizardStore();

  // Keyboard shortcuts for undo/redo
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      const isMac = navigator.platform.toUpperCase().indexOf('MAC') >= 0;
      const isCtrlOrCmd = isMac ? event.metaKey : event.ctrlKey;

      // Cmd/Ctrl + Z for undo
      if (isCtrlOrCmd && event.key === 'z' && !event.shiftKey) {
        event.preventDefault();
        if (canUndo) {
          undo();
        }
      }
      // Cmd/Ctrl + Shift + Z for redo
      else if (isCtrlOrCmd && event.key === 'z' && event.shiftKey) {
        event.preventDefault();
        if (canRedo) {
          redo();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [canUndo, canRedo, undo, redo]);

  const handleChange = useCallback(
    (name: string, value: any) => {
      handleFieldChange(name, value);
    },
    [handleFieldChange]
  );

  const handleBlur = useCallback(
    (name: string, value: any) => {
      handleFieldBlur(name, value);
    },
    [handleFieldBlur]
  );

  const currentStepData = visibleSteps[currentStep];
  const isLastStep = currentStep === visibleSteps.length - 1;

  const handleSubmit = useCallback(async () => {
    await nextStep();
  }, [nextStep]);

  return (
    <div className="wizard-container">
      <div className="wizard-header">
        <h1>Insurance Quote Calculator</h1>
        <div className="wizard-actions">
          <button
            type="button"
            className="wizard-undo-redo"
            onClick={undo}
            disabled={!canUndo}
            title="Undo (Cmd/Ctrl+Z)"
          >
            ↶ Undo
          </button>
          <button
            type="button"
            className="wizard-undo-redo"
            onClick={redo}
            disabled={!canRedo}
            title="Redo (Cmd/Ctrl+Shift+Z)"
          >
            ↷ Redo
          </button>
          <button type="button" className="wizard-reset" onClick={reset}>
            Reset
          </button>
        </div>
      </div>

      <ProgressIndicator
        steps={visibleSteps}
        currentStep={currentStep}
        completedSteps={completedSteps}
        progress={progress}
        onStepClick={goToStep}
        canProceedToStep={canProceedToStep}
      />

      <div className="wizard-content">
        <div className="wizard-step-container">
          {currentStepData?.id === 'review-quote' ? (
            <ReviewStep
              values={values}
              quote={calculatedQuote}
              onEdit={goToStep}
            />
          ) : currentStepData ? (
            <WizardStep
              step={currentStepData}
              values={values}
              errors={errors}
              touched={touched}
              isValidating={isValidating}
              onFieldChange={handleChange}
              onFieldBlur={handleBlur}
            />
          ) : null}
        </div>

        <div className="wizard-sidebar">
          <QuoteDisplay quote={calculatedQuote} isValidating={isValidating} />
        </div>
      </div>

      <div className="wizard-footer">
        <button
          type="button"
          className="wizard-button wizard-button-secondary"
          onClick={prevStep}
          disabled={currentStep === 0}
        >
          Previous
        </button>
        {isLastStep ? (
          <button
            type="button"
            className="wizard-button wizard-button-primary"
            onClick={handleSubmit}
            disabled={isValidating}
          >
            Submit Quote
          </button>
        ) : (
          <button
            type="button"
            className="wizard-button wizard-button-primary"
            onClick={nextStep}
            disabled={isValidating}
          >
            Next
          </button>
        )}
      </div>
    </div>
  );
}

