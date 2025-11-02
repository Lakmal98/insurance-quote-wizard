import React, { memo, useCallback, useMemo, useState, useEffect, useRef } from 'react';
import { VirtualizedSelect } from './VirtualizedSelect';
import { FormField as FormFieldType } from '../types';

interface FormFieldProps {
  field: FormFieldType;
  value: any;
  errors?: string[];
  touched?: boolean;
  isValidating?: boolean;
  onChange: (name: string, value: any) => void;
  onBlur?: (name: string, value: any) => void;
}

export const FormField = memo(function FormField({
  field,
  value: propValue,
  errors = [],
  touched = false,
  isValidating = false,
  onChange,
  onBlur,
}: FormFieldProps) {
  const [localValue, setLocalValue] = useState(propValue || field.defaultValue || '');
  const inputRef = useRef<HTMLInputElement | HTMLSelectElement | null>(null);
  const prevPropValueRef = useRef(propValue);

  useEffect(() => {
    // Only update if propValue actually changed
    if (propValue !== prevPropValueRef.current) {
      const newValue = propValue ?? field.defaultValue ?? '';
      setLocalValue(newValue);
      prevPropValueRef.current = propValue;
    }
  }, [propValue, field.defaultValue]);

  const handleChange = useCallback(
    (newValue: any) => {
      const transformedValue = field.transform
        ? field.transform(newValue)
        : newValue;
      setLocalValue(newValue);
      onChange(field.name, transformedValue);
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [field.name, field.transform, onChange]
  );

  const handleBlurEvent = useCallback(() => {
    if (onBlur) {
      onBlur(field.name, localValue);
    }
  }, [field.name, localValue, onBlur]);

  const showErrors = useMemo(() => touched && errors.length > 0, [touched, errors]);

  const renderInput = () => {
    switch (field.type) {
      case 'text':
        return (
          <input
            ref={inputRef as React.RefObject<HTMLInputElement>}
            type="text"
            name={field.name}
            value={localValue || ''}
            onChange={(e) => handleChange(e.target.value)}
            onBlur={handleBlurEvent}
            placeholder={field.placeholder}
            className={`form-input ${showErrors ? 'error' : ''}`}
            autoComplete="off"
          />
        );

      case 'number':
        return (
          <input
            ref={inputRef as React.RefObject<HTMLInputElement>}
            type="number"
            name={field.name}
            value={localValue || ''}
            onChange={(e) => {
              const val = e.target.value;
              const numValue = val === '' ? '' : Number(val);
              handleChange(numValue);
            }}
            onBlur={handleBlurEvent}
            min={field.min}
            max={field.max}
            step="1"
            placeholder={field.placeholder}
            className={`form-input ${showErrors ? 'error' : ''}`}
            autoComplete="off"
          />
        );

      case 'date':
        return (
          <input
            ref={inputRef as React.RefObject<HTMLInputElement>}
            type="date"
            name={field.name}
            value={localValue || ''}
            onChange={(e) => handleChange(e.target.value)}
            onBlur={handleBlurEvent}
            className={`form-input ${showErrors ? 'error' : ''}`}
          />
        );

      case 'select':
        if (field.options && field.options.length > 50) {
          return (
            <VirtualizedSelect
              options={field.options}
              value={localValue}
              onChange={handleChange}
              placeholder={field.placeholder}
            />
          );
        }
        return (
          <select
            ref={inputRef as React.RefObject<HTMLSelectElement>}
            name={field.name}
            value={localValue || ''}
            onChange={(e) => handleChange(e.target.value)}
            onBlur={handleBlurEvent}
            className={`form-input ${showErrors ? 'error' : ''}`}
          >
            <option value="">{field.placeholder || 'Select an option'}</option>
            {field.options?.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        );

      case 'conditional':
        return (
          <label className="form-checkbox">
            <input
              type="checkbox"
              name={field.name}
              checked={localValue || false}
              onChange={(e) => handleChange(e.target.checked)}
              onBlur={handleBlurEvent}
            />
            <span>{field.label}</span>
          </label>
        );

      default:
        return null;
    }
  };

  return (
    <div className="form-field">
      <label className="form-label">
        {field.label}
        {field.validators.some((v) => !v.validate('', {})) && (
          <span className="required">*</span>
        )}
      </label>
      {renderInput()}
      {isValidating && <div className="validating-indicator">Validating...</div>}
      {showErrors && (
        <div className="form-errors">
          {errors.map((error, index) => (
            <div key={index} className="form-error">
              {error}
            </div>
          ))}
        </div>
      )}
    </div>
  );
});

// Custom comparison function for memo to optimize re-renders
// Only re-render when actual props that affect rendering change
FormField.displayName = 'FormField';

export const arePropsEqual = (prevProps: FormFieldProps, nextProps: FormFieldProps): boolean => {
  // Field structure comparison (name, type, options)
  if (prevProps.field.name !== nextProps.field.name) return false;
  if (prevProps.field.type !== nextProps.field.type) return false;
  
  // Value comparison
  if (prevProps.value !== nextProps.value) return false;
  
  // Errors comparison (array comparison)
  if (prevProps.errors?.length !== nextProps.errors?.length) return false;
  if (prevProps.errors?.some((err, idx) => err !== nextProps.errors?.[idx])) return false;
  
  // Touched and validating state
  if (prevProps.touched !== nextProps.touched) return false;
  if (prevProps.isValidating !== nextProps.isValidating) return false;
  
  // Callbacks don't need to be compared as they should be stable with useCallback
  return true;
};

