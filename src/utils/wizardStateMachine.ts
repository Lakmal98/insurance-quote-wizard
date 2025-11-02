export type WizardState = 
  | 'idle'
  | 'validating'
  | 'validated'
  | 'error'
  | 'completed'
  | 'submitted';

export type WizardEvent = 
  | 'VALIDATE_STEP'
  | 'VALIDATION_PASSED'
  | 'VALIDATION_FAILED'
  | 'PROCEED_NEXT'
  | 'GO_BACK'
  | 'JUMP_TO_STEP'
  | 'RESET'
  | 'SUBMIT';

export interface WizardStateMachine {
  state: WizardState;
  currentStep: number;
  canTransition: (event: WizardEvent, targetStep?: number) => boolean;
  transition: (event: WizardEvent, targetStep?: number) => WizardState;
  updateContext: (newContext: Partial<WizardStateContext>) => void;
}

export interface WizardStateContext {
  currentStep: number;
  totalSteps: number;
  completedSteps: Set<number>;
  isStepValid: boolean;
  isValidating: boolean;
  hasErrors: boolean;
}

export class WizardStateMachineImpl implements WizardStateMachine {
  private _state: WizardState = 'idle';
  private _currentStep: number = 0;

  constructor(private context: WizardStateContext) {
    this._currentStep = context.currentStep;
  }

  get state(): WizardState {
    return this._state;
  }

  get currentStep(): number {
    return this._currentStep;
  }

  canTransition(event: WizardEvent, targetStep?: number): boolean {
    const { state: currentState } = this;

    switch (currentState) {
      case 'idle':
        return ['VALIDATE_STEP', 'PROCEED_NEXT', 'GO_BACK', 'JUMP_TO_STEP', 'RESET'].includes(event);
      
      case 'validating':
        return ['VALIDATION_PASSED', 'VALIDATION_FAILED'].includes(event);
      
      case 'validated':
        return ['PROCEED_NEXT', 'GO_BACK', 'JUMP_TO_STEP', 'RESET', 'SUBMIT'].includes(event);
      
      case 'error':
        return ['VALIDATE_STEP', 'PROCEED_NEXT', 'GO_BACK', 'JUMP_TO_STEP', 'RESET'].includes(event);
      
      case 'completed':
        return ['RESET', 'SUBMIT'].includes(event);
      
      case 'submitted':
        return ['RESET'].includes(event);
      
      default:
        return false;
    }
  }

  transition(event: WizardEvent, targetStep?: number): WizardState {
    if (!this.canTransition(event, targetStep)) {
      return this._state;
    }

    const { context } = this;
    let newState: WizardState = this._state;

    switch (event) {
      case 'VALIDATE_STEP':
        if (this._state !== 'validating') {
          newState = 'validating';
        }
        break;

      case 'VALIDATION_PASSED':
        if (this._state === 'validating') {
          newState = 'validated';
        }
        break;

      case 'VALIDATION_FAILED':
        if (this._state === 'validating') {
          newState = 'error';
        }
        break;

      case 'PROCEED_NEXT':
        if (this._state === 'validated' || this._state === 'idle') {
          if (context.isStepValid && this._currentStep < context.totalSteps - 1) {
            this._currentStep += 1;
            newState = 'idle';
          }
        }
        break;

      case 'GO_BACK':
        if (this._currentStep > 0) {
          this._currentStep -= 1;
          newState = 'idle';
        }
        break;

      case 'JUMP_TO_STEP':
        if (targetStep !== undefined) {
          if (
            targetStep >= 0 &&
            targetStep < context.totalSteps &&
            (targetStep <= this._currentStep || context.completedSteps.has(targetStep - 1))
          ) {
            this._currentStep = targetStep;
            newState = 'idle';
          }
        }
        break;

      case 'RESET':
        this._currentStep = 0;
        newState = 'idle';
        break;

      case 'SUBMIT':
        if (this._state === 'validated' || this._state === 'completed') {
          newState = 'submitted';
        }
        break;

      default:
        return this._state;
    }

    this._state = newState;
    return newState;
  }

  updateContext(newContext: Partial<WizardStateContext>): void {
    Object.assign(this.context, newContext);
  }

  reset(): void {
    this._state = 'idle';
    this._currentStep = 0;
  }
}

export function createWizardStateMachine(context: WizardStateContext): WizardStateMachine {
  return new WizardStateMachineImpl(context);
}

