
import { useState, useCallback } from 'react';

export type RegistrationStep = 
  | 'idle'
  | 'validating_code'
  | 'checking_user'
  | 'creating_account'
  | 'linking_project'
  | 'verifying_registration'
  | 'completing'
  | 'success'
  | 'error';

export interface RegistrationProgress {
  step: RegistrationStep;
  message: string;
  progress: number;
}

const STEP_MESSAGES: Record<RegistrationStep, string> = {
  idle: 'מוכן להתחיל...',
  validating_code: 'בודק קוד פרויקט...',
  checking_user: 'בודק קיום משתמש...',
  creating_account: 'יוצר חשבון משתמש...',
  linking_project: 'מקשר לפרויקט...',
  verifying_registration: 'מאמת רישום...',
  completing: 'משלים הרישום...',
  success: 'הרישום הושלם בהצלחה!',
  error: 'אירעה שגיאה ברישום'
};

const STEP_PROGRESS: Record<RegistrationStep, number> = {
  idle: 0,
  validating_code: 15,
  checking_user: 25,
  creating_account: 45,
  linking_project: 65,
  verifying_registration: 80,
  completing: 95,
  success: 100,
  error: 0
};

export const useRegistrationSteps = () => {
  const [currentStep, setCurrentStep] = useState<RegistrationStep>('idle');

  const updateStep = useCallback((step: RegistrationStep) => {
    setCurrentStep(step);
  }, []);

  const getProgress = useCallback((): RegistrationProgress => {
    return {
      step: currentStep,
      message: STEP_MESSAGES[currentStep],
      progress: STEP_PROGRESS[currentStep]
    };
  }, [currentStep]);

  const reset = useCallback(() => {
    setCurrentStep('idle');
  }, []);

  return {
    currentStep,
    updateStep,
    getProgress,
    reset
  };
};
