export interface FormState {
  currentStep: number;
  steps: FormStep[];
  values: Record<string, any>;
  errors: Record<string, string[]>;
  touched: Record<string, boolean>;
  isDirty: boolean;
  isValidating: boolean;
  calculatedQuote: QuoteResult | null;
}

export interface FormStep {
  id: string;
  title: string;
  fields: FormField[];
  validation: ValidationRule[];
  shouldRender: (values: Record<string, any>) => boolean;
  estimatedTime: number;
}

export interface FormField {
  name: string;
  type: 'text' | 'number' | 'select' | 'multi-select' | 'date' | 'conditional';
  label: string;
  validators: Validator[];
  dependencies: string[];
  asyncValidator?: (value: any) => Promise<string | null>;
  transform?: (value: any) => any;
  defaultValue?: any;
  options?: { value: string; label: string }[];
  placeholder?: string;
  min?: number;
  max?: number;
}

export interface ValidationRule {
  field: string;
  validate: (value: any, allValues: Record<string, any>) => string | null;
  debounceMs?: number;
}

export interface Validator {
  validate: (value: any, allValues: Record<string, any>) => string | null;
  message?: string;
}

export interface QuoteResult {
  basePrice: number;
  adjustments: PriceAdjustment[];
  totalPrice: number;
  breakdown: PriceBreakdown[];
  calculatedAt: Date;
}

export interface PriceAdjustment {
  label: string;
  amount: number;
  reason: string;
}

export interface PriceBreakdown {
  category: string;
  amount: number;
  percentage: number;
}

export interface UndoRedoState<T> {
  past: T[];
  present: T;
  future: T[];
}

export interface FormValues {
  [key: string]: any;
}

