import React, { useCallback, useMemo, useEffect, useRef } from 'react';
import { useWizardStore } from '../store/wizardStore';
import { useUndoRedo } from './useUndoRedo';
import { FormValues } from '../types';
import {
  personalInfoSchema,
  coverageDetailsSchema,
  additionalInfoSchema,
  validateZipCode,
  validateCoverageAvailability,
  crossFieldValidation,
} from '../utils/validation';

export function useWizard() {
  const {
    currentStep,
    steps,
    values,
    errors,
    touched,
    isValidating,
    calculatedQuote,
    completedSteps,
    stateMachine,
    setCurrentStep,
    updateValue,
    setError,
    setTouched,
    setIsValidating,
    markStepCompleted,
    reset: resetStore,
    getVisibleSteps,
    canProceedToStep,
    initializeStateMachine,
    getStateMachineContext,
  } = useWizardStore();

  React.useEffect(() => {
    if (!stateMachine) {
      initializeStateMachine();
    }
  }, [stateMachine, initializeStateMachine]);

  React.useEffect(() => {
    if (stateMachine) {
      stateMachine.updateContext(getStateMachineContext());
    }
  }, [currentStep, completedSteps, errors, isValidating, stateMachine, getStateMachineContext]);

  const { state: undoRedoState, set: setUndoRedo, undo, redo, canUndo, canRedo } =
    useUndoRedo<FormValues>(values);

  // Memoize visible steps based on values to prevent unnecessary recalculations
  // getVisibleSteps accesses store directly, but we need values as dependency
  // to trigger recalculation when form values change
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const visibleSteps = useMemo(() => getVisibleSteps(), [values]);

  const prevValuesRef = React.useRef<string>(JSON.stringify(values));
  const isUndoRedoActionRef = React.useRef(false);
  const asyncValidationTimeoutRef = useRef<Record<string, NodeJS.Timeout>>({});

  useEffect(() => {
    const currentValuesStr = JSON.stringify(values);
    if (currentValuesStr !== prevValuesRef.current && !isUndoRedoActionRef.current) {
      setUndoRedo(values);
      prevValuesRef.current = currentValuesStr;
    }
  }, [values, setUndoRedo]);

  const handleUndo = useCallback(() => {
    isUndoRedoActionRef.current = true;
    undo();
    setTimeout(() => {
      isUndoRedoActionRef.current = false;
    }, 100);
  }, [undo]);

  const handleRedo = useCallback(() => {
    isUndoRedoActionRef.current = true;
    redo();
    setTimeout(() => {
      isUndoRedoActionRef.current = false;
    }, 100);
  }, [redo]);

  useEffect(() => {
    const currentUndoRedoStr = JSON.stringify(undoRedoState);
    if (currentUndoRedoStr !== prevValuesRef.current && isUndoRedoActionRef.current) {
      Object.keys(undoRedoState).forEach((key) => {
        if (undoRedoState[key] !== values[key]) {
          updateValue(key, undoRedoState[key]);
        }
      });
      prevValuesRef.current = currentUndoRedoStr;
    }
  }, [undoRedoState, values, updateValue]);

  const validateField = useCallback(
    async (fieldName: string, value: any, allValues: FormValues) => {
      setIsValidating(true);
      
      const fieldErrors: string[] = [];

      // Synchronous validation (runs immediately, non-blocking)
      const syncError = crossFieldValidation(fieldName, value, allValues);
      if (syncError) {
        fieldErrors.push(syncError);
      }

      let schema;
      if (fieldName === 'fullName' || fieldName === 'dateOfBirth' || fieldName === 'occupation') {
        schema = personalInfoSchema;
      } else if (
        fieldName === 'coverageType' ||
        fieldName === 'coverageAmount' ||
        fieldName === 'coverageStartDate' ||
        fieldName === 'coverageEndDate' ||
        fieldName === 'zipCode'
      ) {
        schema = coverageDetailsSchema;
      } else if (fieldName === 'numberOfVehicles' || fieldName === 'hasMultipleProperties') {
        schema = additionalInfoSchema;
      }

      if (schema) {
        try {
          schema.parse(allValues);
        } catch (err: any) {
          if (err.errors) {
            const fieldError = err.errors.find((e: any) => e.path.includes(fieldName));
            if (fieldError) {
              fieldErrors.push(fieldError.message);
            }
          }
        }
      }

      // Set synchronous errors immediately (non-blocking)
      setError(fieldName, fieldErrors);

      // Clear existing async validation timeout for this field
      if (asyncValidationTimeoutRef.current[fieldName]) {
        clearTimeout(asyncValidationTimeoutRef.current[fieldName]);
      }

      // Debounced async validations (300ms delay)
      if (fieldName === 'zipCode' && value && value.length === 5) {
        asyncValidationTimeoutRef.current[fieldName] = setTimeout(async () => {
          const zipError = await validateZipCode(value);
          if (zipError) {
            setError(fieldName, [...fieldErrors, zipError]);
          }
          setIsValidating(false);
        }, 300);
      } else if (fieldName === 'coverageStartDate' && value) {
        asyncValidationTimeoutRef.current[fieldName] = setTimeout(async () => {
          const availabilityError = await validateCoverageAvailability(
            value,
            allValues.coverageType
          );
          if (availabilityError) {
            setError(fieldName, [...fieldErrors, availabilityError]);
          }
          setIsValidating(false);
        }, 300);
      } else {
        setIsValidating(false);
      }
    },
    [setError, setIsValidating]
  );

  const handleFieldChange = useCallback(
    async (name: string, value: any) => {
      const startTime = performance.now();
      
      // Update value immediately for responsive UI (non-blocking)
      updateValue(name, value);
      
      // For async validation fields, validate immediately on change
      // For other fields, debounce to prevent excessive validation
      const needsAsyncValidation = name === 'zipCode' || name === 'coverageStartDate';
      const newValues = { ...values, [name]: value };
      
      if (needsAsyncValidation) {
        setTouched(name);
        // Run validation asynchronously without blocking
        Promise.resolve().then(() => {
          validateField(name, value, newValues);
        });

        const currentStepFields = steps[currentStep]?.fields || [];
        currentStepFields.forEach((field) => {
          if (field.dependencies.includes(name)) {
            Promise.resolve().then(() => {
              validateField(field.name, newValues[field.name], newValues);
            });
          }
        });
      }
      
      const endTime = performance.now();
      const duration = endTime - startTime;
      
      // Log performance warning if interaction takes more than 50ms
      if (duration > 50) {
        console.warn(`Field change for "${name}" took ${duration.toFixed(2)}ms (target: <50ms)`);
      }
    },
    [values, currentStep, steps, updateValue, setTouched, validateField]
  );

  const handleFieldBlur = useCallback(
    async (name: string, value: any) => {
      const startTime = performance.now();
      
      setTouched(name);
      const newValues = { ...values, [name]: value };
      
      // Run validation asynchronously without blocking
      Promise.resolve().then(() => {
        validateField(name, value, newValues);
      });

      const currentStepFields = steps[currentStep]?.fields || [];
      currentStepFields.forEach((field) => {
        if (field.dependencies.includes(name)) {
          Promise.resolve().then(() => {
            validateField(field.name, newValues[field.name], newValues);
          });
        }
      });
      
      const endTime = performance.now();
      const duration = endTime - startTime;
      
      // Log performance warning if blur handling takes more than 50ms
      if (duration > 50) {
        console.warn(`Field blur for "${name}" took ${duration.toFixed(2)}ms (target: <50ms)`);
      }
    },
    [values, currentStep, steps, setTouched, validateField]
  );

  const validateCurrentStep = useCallback(async (): Promise<boolean> => {
    const step = visibleSteps[currentStep];
    if (!step) return false;

    const startTime = performance.now();
    setIsValidating(true);
    const stepErrors: Record<string, string[]> = {};

    // Batch all async validations to run in parallel
    const asyncValidations: Promise<{ fieldName: string; error: string | null }>[] = [];

    for (const field of step.fields) {
      const value = values[field.name];
      const allValues = values;
      const fieldErrors: string[] = [];

      // Synchronous validation (fast)
      const syncError = crossFieldValidation(field.name, value, allValues);
      if (syncError) {
        fieldErrors.push(syncError);
      }

      let schema;
      if (step.id === 'personal-info') {
        schema = personalInfoSchema;
      } else if (step.id === 'coverage-details') {
        schema = coverageDetailsSchema;
      } else if (step.id === 'additional-info') {
        schema = additionalInfoSchema;
      }

      if (schema) {
        try {
          schema.parse(allValues);
        } catch (err: any) {
          if (err.errors) {
            const fieldError = err.errors.find((e: any) =>
              e.path.includes(field.name)
            );
            if (fieldError) {
              fieldErrors.push(fieldError.message);
            }
          }
        }
      }

      // Queue async validations to run in parallel
      if (field.name === 'zipCode') {
        if (!value || value.trim() === '') {
          fieldErrors.push('Zip code is required');
        } else {
          asyncValidations.push(
            validateZipCode(value).then((zipError) => ({
              fieldName: field.name,
              error: zipError,
            }))
          );
        }
      }

      if (field.name === 'coverageStartDate') {
        if (!value) {
          fieldErrors.push('Start date is required');
        } else {
          asyncValidations.push(
            validateCoverageAvailability(value, allValues.coverageType).then(
              (availabilityError) => ({
                fieldName: field.name,
                error: availabilityError,
              })
            )
          );
        }
      }

      stepErrors[field.name] = fieldErrors;
      setError(field.name, fieldErrors);
      setTouched(field.name);
    }

    // Wait for all async validations to complete in parallel
    const asyncResults = await Promise.all(asyncValidations);
    
    // Process async validation results
    asyncResults.forEach(({ fieldName, error }) => {
      if (error) {
        const currentErrors = stepErrors[fieldName] || [];
        const updatedErrors = [...currentErrors, error];
        stepErrors[fieldName] = updatedErrors;
        setError(fieldName, updatedErrors);
      }
    });

    // Check if there are any errors
    const hasErrors = Object.values(stepErrors).some(errors => errors.length > 0);

    setIsValidating(false);
    
    const endTime = performance.now();
    const duration = endTime - startTime;
    console.log(`Step validation took ${duration.toFixed(2)}ms (${step.fields.length} fields)`);

    return !hasErrors;
  }, [
    visibleSteps,
    currentStep,
    values,
    setError,
    setTouched,
    setIsValidating,
  ]);


  const nextStep = useCallback(async () => {
    if (stateMachine) {
      stateMachine.transition('VALIDATE_STEP');
      setIsValidating(true);
    }

    const isValid = await validateCurrentStep();
    
    if (stateMachine) {
      if (isValid) {
        stateMachine.transition('VALIDATION_PASSED');
      } else {
        stateMachine.transition('VALIDATION_FAILED');
      }
    }

    if (!isValid) return;

    if (currentStep < visibleSteps.length - 1) {
      markStepCompleted(currentStep);
      
      if (stateMachine) {
        stateMachine.transition('PROCEED_NEXT');
      }
      
      setCurrentStep(currentStep + 1);
    }
  }, [currentStep, visibleSteps.length, validateCurrentStep, markStepCompleted, setCurrentStep, stateMachine, setIsValidating]);

  const prevStep = useCallback(() => {
    if (currentStep > 0) {
      if (stateMachine) {
        stateMachine.transition('GO_BACK');
      }
      setCurrentStep(currentStep - 1);
    }
  }, [currentStep, setCurrentStep, stateMachine]);

  const goToStep = useCallback(
    (step: number) => {
      if (canProceedToStep(step)) {
        if (stateMachine) {
          stateMachine.transition('JUMP_TO_STEP', step);
        }
        setCurrentStep(step);
      }
    },
    [canProceedToStep, setCurrentStep, stateMachine]
  );

  const progress = useMemo(() => {
    const completedCount = Array.from(completedSteps).length;
    const totalVisibleSteps = visibleSteps.length;
    return totalVisibleSteps > 0 ? (completedCount / totalVisibleSteps) * 100 : 0;
  }, [completedSteps, visibleSteps.length]);

  useEffect(() => {
    const stored = localStorage.getItem('wizardState');
    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        Object.keys(parsed.values || {}).forEach((key) => {
          updateValue(key, parsed.values[key]);
        });
        if (parsed.currentStep !== undefined) {
          setCurrentStep(parsed.currentStep);
        }
        if (parsed.completedSteps && Array.isArray(parsed.completedSteps)) {
          parsed.completedSteps.forEach((step: number) => {
            markStepCompleted(step);
          });
        }
      } catch (err) {
        console.error('Failed to restore wizard state:', err);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const stateToSave = {
      values,
      currentStep,
      completedSteps: Array.from(completedSteps),
    };
    localStorage.setItem('wizardState', JSON.stringify(stateToSave));
  }, [values, currentStep, completedSteps]);

  return {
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
    undo: handleUndo,
    redo: handleRedo,
    reset: resetStore,
    canProceedToStep,
  };
}

