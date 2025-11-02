import { create } from 'zustand';
import { FormStep, FormValues, QuoteResult } from '../types';
import { calculateQuote } from '../utils/priceCalculator';
import { WizardStateMachine, WizardStateContext, createWizardStateMachine } from '../utils/wizardStateMachine';

interface WizardStore {
  currentStep: number;
  steps: FormStep[];
  values: FormValues;
  errors: Record<string, string[]>;
  touched: Record<string, boolean>;
  isDirty: boolean;
  isValidating: boolean;
  calculatedQuote: QuoteResult | null;
  completedSteps: Set<number>;
  stateMachine: WizardStateMachine | null;
  getStateMachineContext: () => WizardStateContext;
  initializeStateMachine: () => void;
  setCurrentStep: (step: number) => void;
  updateValue: (name: string, value: any) => void;
  setError: (name: string, errors: string[]) => void;
  setTouched: (name: string) => void;
  setIsValidating: (isValidating: boolean) => void;
  markStepCompleted: (step: number) => void;
  calculateQuote: () => void;
  reset: () => void;
  getVisibleSteps: () => FormStep[];
  canProceedToStep: (step: number) => boolean;
}

const initialValues: FormValues = {
  fullName: '',
  dateOfBirth: '',
  occupation: '',
  coverageType: '',
  coverageAmount: 100000,
  coverageStartDate: '',
  coverageEndDate: '',
  zipCode: '',
  numberOfVehicles: 1,
  hasMultipleProperties: false,
  highValueItems: [],
};

const createSteps = (): FormStep[] => [
  {
    id: 'personal-info',
    title: 'Personal Information',
    estimatedTime: 2,
    fields: [
      {
        name: 'fullName',
        type: 'text',
        label: 'Full Name',
        validators: [],
        dependencies: [],
      },
      {
        name: 'dateOfBirth',
        type: 'date',
        label: 'Date of Birth',
        validators: [],
        dependencies: [],
      },
      {
        name: 'occupation',
        type: 'select',
        label: 'Occupation',
        validators: [],
        dependencies: [],
        options: [
          { value: 'doctor', label: 'Doctor' },
          { value: 'engineer', label: 'Engineer' },
          { value: 'teacher', label: 'Teacher' },
          { value: 'lawyer', label: 'Lawyer' },
          { value: 'accountant', label: 'Accountant' },
          { value: 'nurse', label: 'Nurse' },
          { value: 'architect', label: 'Architect' },
          { value: 'dentist', label: 'Dentist' },
          { value: 'pharmacist', label: 'Pharmacist' },
          { value: 'veterinarian', label: 'Veterinarian' },
          { value: 'surgeon', label: 'Surgeon' },
          { value: 'pilot', label: 'Pilot' },
          { value: 'police_officer', label: 'Police Officer' },
          { value: 'firefighter', label: 'Firefighter' },
          { value: 'military', label: 'Military Personnel' },
          { value: 'chef', label: 'Chef' },
          { value: 'electrician', label: 'Electrician' },
          { value: 'plumber', label: 'Plumber' },
          { value: 'carpenter', label: 'Carpenter' },
          { value: 'mechanic', label: 'Mechanic' },
          { value: 'driver', label: 'Driver' },
          { value: 'truck_driver', label: 'Truck Driver' },
          { value: 'bus_driver', label: 'Bus Driver' },
          { value: 'taxi_driver', label: 'Taxi Driver' },
          { value: 'delivery_driver', label: 'Delivery Driver' },
          { value: 'sales_representative', label: 'Sales Representative' },
          { value: 'marketing_manager', label: 'Marketing Manager' },
          { value: 'business_analyst', label: 'Business Analyst' },
          { value: 'software_developer', label: 'Software Developer' },
          { value: 'it_manager', label: 'IT Manager' },
          { value: 'data_scientist', label: 'Data Scientist' },
          { value: 'graphic_designer', label: 'Graphic Designer' },
          { value: 'web_designer', label: 'Web Designer' },
          { value: 'photographer', label: 'Photographer' },
          { value: 'journalist', label: 'Journalist' },
          { value: 'writer', label: 'Writer' },
          { value: 'editor', label: 'Editor' },
          { value: 'translator', label: 'Translator' },
          { value: 'consultant', label: 'Consultant' },
          { value: 'banker', label: 'Banker' },
          { value: 'financial_advisor', label: 'Financial Advisor' },
          { value: 'insurance_agent', label: 'Insurance Agent' },
          { value: 'real_estate_agent', label: 'Real Estate Agent' },
          { value: 'realtor', label: 'Realtor' },
          { value: 'property_manager', label: 'Property Manager' },
          { value: 'hotel_manager', label: 'Hotel Manager' },
          { value: 'restaurant_manager', label: 'Restaurant Manager' },
          { value: 'retail_manager', label: 'Retail Manager' },
          { value: 'hr_manager', label: 'HR Manager' },
          { value: 'administrator', label: 'Administrator' },
          { value: 'secretary', label: 'Secretary' },
          { value: 'receptionist', label: 'Receptionist' },
          { value: 'customer_service', label: 'Customer Service' },
          { value: 'cashier', label: 'Cashier' },
          { value: 'waiter', label: 'Waiter' },
          { value: 'bartender', label: 'Bartender' },
          { value: 'barista', label: 'Barista' },
          { value: 'cleaner', label: 'Cleaner' },
          { value: 'janitor', label: 'Janitor' },
          { value: 'security_guard', label: 'Security Guard' },
          { value: 'farmer', label: 'Farmer' },
          { value: 'fisherman', label: 'Fisherman' },
          { value: 'construction_worker', label: 'Construction Worker' },
          { value: 'welder', label: 'Welder' },
          { value: 'painter', label: 'Painter' },
          { value: 'roofer', label: 'Roofer' },
          { value: 'student', label: 'Student' },
          { value: 'unemployed', label: 'Unemployed' },
          { value: 'retired', label: 'Retired' },
          { value: 'homemaker', label: 'Homemaker' },
        ],
      },
    ],
    validation: [],
    shouldRender: () => true,
  },
  {
    id: 'coverage-details',
    title: 'Coverage Details',
    estimatedTime: 3,
    fields: [
      {
        name: 'coverageType',
        type: 'select',
        label: 'Coverage Type',
        validators: [],
        dependencies: [],
        options: [
          { value: 'basic', label: 'Basic' },
          { value: 'standard', label: 'Standard' },
          { value: 'premium', label: 'Premium' },
          { value: 'comprehensive', label: 'Comprehensive' },
        ],
      },
      {
        name: 'coverageAmount',
        type: 'number',
        label: 'Coverage Amount (LKR)',
        validators: [],
        dependencies: ['coverageType'],
        min: 10000,
        max: 50000000,
      },
      {
        name: 'coverageStartDate',
        type: 'date',
        label: 'Coverage Start Date',
        validators: [],
        dependencies: [],
      },
      {
        name: 'coverageEndDate',
        type: 'date',
        label: 'Coverage End Date',
        validators: [],
        dependencies: ['coverageStartDate'],
      },
      {
        name: 'zipCode',
        type: 'text',
        label: 'Zip Code',
        validators: [],
        dependencies: [],
        placeholder: '12345',
        defaultValue: '',
      },
    ],
    validation: [],
    shouldRender: () => true,
  },
  {
    id: 'additional-info',
    title: 'Additional Information',
    estimatedTime: 4,
    fields: [
      {
        name: 'numberOfVehicles',
        type: 'number',
        label: 'Number of Vehicles',
        validators: [],
        dependencies: [],
        min: 1,
        max: 10,
        defaultValue: 1,
      },
      {
        name: 'hasMultipleProperties',
        type: 'conditional',
        label: 'Multiple Properties',
        validators: [],
        dependencies: [],
      },
    ],
    validation: [],
    shouldRender: (values) => {
      return values.coverageType !== undefined && values.coverageType !== '';
    },
  },
  {
    id: 'review-quote',
    title: 'Review & Quote',
    estimatedTime: 2,
    fields: [],
    validation: [],
    shouldRender: () => true,
  },
];

export const useWizardStore = create<WizardStore>((set, get) => {
  const store = {
    currentStep: 0,
    steps: createSteps(),
    values: initialValues,
    errors: {},
    touched: {},
    isDirty: false,
    isValidating: false,
    calculatedQuote: calculateQuote(initialValues), // Calculate initial quote
    completedSteps: new Set<number>(),
    stateMachine: null as WizardStateMachine | null,

    getStateMachineContext: (): WizardStateContext => {
      const state = get();
      const visibleSteps = state.getVisibleSteps();
      const hasErrors = Object.values(state.errors).some(errors => errors.length > 0);
      const currentStepIndex = state.currentStep;
      const isStepValid = !hasErrors && state.completedSteps.has(currentStepIndex);
      
      return {
        currentStep: state.currentStep,
        totalSteps: visibleSteps.length,
        completedSteps: state.completedSteps,
        isStepValid,
        isValidating: state.isValidating,
        hasErrors,
      };
    },

    initializeStateMachine: () => {
      const state = get();
      const context = state.getStateMachineContext();
      const machine = createWizardStateMachine(context);
      set({ stateMachine: machine });
    },

    setCurrentStep: (step: number) => {
      const state = get();
      if (state.canProceedToStep(step)) {
        if (state.stateMachine) {
          state.stateMachine.transition('JUMP_TO_STEP', step);
          state.stateMachine.updateContext(state.getStateMachineContext());
        }
        set({ currentStep: step });
      }
    },

    updateValue: (name: string, value: any) => {
      set((state) => {
        const newValues = { ...state.values, [name]: value };
        return {
          values: newValues,
          isDirty: true,
          errors: { ...state.errors, [name]: [] },
        };
      });
      get().calculateQuote();
    },

    setError: (name: string, errors: string[]) => {
      set((state) => ({
        errors: { ...state.errors, [name]: errors },
      }));
    },

    setTouched: (name: string) => {
      set((state) => ({
        touched: { ...state.touched, [name]: true },
      }));
    },

    setIsValidating: (isValidating: boolean) => {
      set({ isValidating });
    },

    markStepCompleted: (step: number) => {
      set((state) => {
        const newCompletedSteps = new Set(state.completedSteps);
        newCompletedSteps.add(step);
        return { completedSteps: newCompletedSteps };
      });
    },

    calculateQuote: () => {
      const state = get();
      const quote = calculateQuote(state.values);
      console.log('Quote calculated:', { values: state.values, quote });
      set({ calculatedQuote: quote });
    },

    reset: () => {
      const state = get();
      if (state.stateMachine) {
        state.stateMachine.transition('RESET');
      }
      set({
        currentStep: 0,
        values: initialValues,
        errors: {},
        touched: {},
        isDirty: false,
        isValidating: false,
        calculatedQuote: null,
        completedSteps: new Set<number>(),
      });
      state.initializeStateMachine();
    },

    getVisibleSteps: () => {
      const state = get();
      return state.steps.filter((step) => step.shouldRender(state.values));
    },

    canProceedToStep: (step: number) => {
      const state = get();
      if (step < 0 || step >= state.steps.length) return false;
      if (step <= state.currentStep) return true;
      if (state.completedSteps.has(state.currentStep)) return true;
      
      for (let i = 0; i < step; i++) {
        if (!state.completedSteps.has(i) && state.steps[i].shouldRender(state.values)) {
          return false;
        }
      }
      return true;
    },
  };

  return store;
});

