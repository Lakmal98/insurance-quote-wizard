import React, { memo } from 'react';
import { FormStep } from '../types';
import { FormField } from './FormField';

interface WizardStepProps {
  step: FormStep;
  values: Record<string, any>;
  errors: Record<string, string[]>;
  touched: Record<string, boolean>;
  isValidating: boolean;
  onFieldChange: (name: string, value: any) => void;
  onFieldBlur?: (name: string, value: any) => void;
}

export const WizardStep = memo(function WizardStep({
  step,
  values,
  errors,
  touched,
  isValidating,
  onFieldChange,
  onFieldBlur,
}: WizardStepProps) {
  return (
    <div className="wizard-step">
      <h2 className="wizard-step-title">{step.title}</h2>
      <div className="wizard-step-fields">
          {step.fields.map((field) => (
            <FormField
              key={field.name}
              field={field}
              value={values[field.name]}
              errors={errors[field.name] || []}
              touched={touched[field.name] || false}
              isValidating={isValidating}
              onChange={onFieldChange}
              onBlur={onFieldBlur}
            />
          ))}
      </div>
    </div>
  );
});

