
import { useState } from 'react';
import { FormField } from './FormField';
import { useProjectCodeValidation } from '@/hooks/useProjectCodeValidation';
import { toast } from 'sonner';

interface ProjectCodeFieldProps {
  value: string;
  onChange: (value: string) => void;
  isLoading: boolean;
  onValidationChange: (isValid: boolean, error: string) => void;
}

export const ProjectCodeField = ({ 
  value, 
  onChange, 
  isLoading,
  onValidationChange 
}: ProjectCodeFieldProps) => {
  const [isValidatingCode, setIsValidatingCode] = useState(false);
  const [codeError, setCodeError] = useState('');
  const [codeValidated, setCodeValidated] = useState(false);
  const { validateProjectCode } = useProjectCodeValidation();

  const validateProjectCodeInput = async (code: string) => {
    const trimmedCode = code.trim();
    if (!trimmedCode) {
      const error = 'קוד פרויקט הוא שדה חובה';
      setCodeError(error);
      setCodeValidated(false);
      onValidationChange(false, error);
      return false;
    }
    if (trimmedCode.length !== 7) {
      const error = 'קוד פרויקט חייב להכיל 7 תווים בדיוק (XXX-XXX)';
      setCodeError(error);
      setCodeValidated(false);
      onValidationChange(false, error);
      return false;
    }
    if (!/^[A-Z0-9]{3}-[A-Z0-9]{3}$/i.test(trimmedCode)) {
      const error = 'קוד פרויקט חייב להיות בפורמט XXX-XXX (3 תווים, מקף, 3 תווים)';
      setCodeError(error);
      setCodeValidated(false);
      onValidationChange(false, error);
      return false;
    }

    if (trimmedCode.length === 7) {
      setIsValidatingCode(true);
      try {
        const validation = await validateProjectCode(trimmedCode);
        if (!validation.isValid) {
          const error = validation.errorMessage || 'קוד פרויקט לא תקין';
          setCodeError(error);
          setCodeValidated(false);
          onValidationChange(false, error);
          return false;
        } else {
          setCodeError('');
          setCodeValidated(true);
          onValidationChange(true, '');
          toast.success(`קוד פרויקט תקין - "${validation.projectName}"`);
          return true;
        }
      } catch (error) {
        const errorMsg = 'שגיאה בבדיקת קוד הפרויקט';
        setCodeError(errorMsg);
        setCodeValidated(false);
        onValidationChange(false, errorMsg);
        return false;
      } finally {
        setIsValidatingCode(false);
      }
    }

    setCodeError('');
    setCodeValidated(false);
    onValidationChange(false, '');
    return true;
  };

  const handleProjectCodeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const rawValue = e.target.value;
    const filteredValue = rawValue.replace(/[^A-Za-z0-9-]/g, '');
    const uppercaseValue = filteredValue.toUpperCase();
    
    if (uppercaseValue.length <= 7) {
      onChange(uppercaseValue);
      setCodeValidated(false);
      if (codeError) {
        setCodeError('');
      }
      
      if (uppercaseValue.length === 7) {
        validateProjectCodeInput(uppercaseValue);
      }
    }
  };

  const fieldClassName = codeError ? 'border-red-500 focus:border-red-500 focus:ring-red-500' : codeValidated ? 'border-green-500 bg-green-50' : isValidatingCode ? 'bg-yellow-50' : '';

  const getStatusText = () => {
    if (isValidatingCode) return 'בודק קוד פרויקט...';
    if (codeValidated && !codeError) return '✓ קוד פרויקט תקין';
    return '';
  };

  return (
    <FormField
      id="projectCode"
      label="קוד פרויקט"
      value={value}
      onChange={handleProjectCodeChange}
      required
      className={fieldClassName}
      placeholder="ABC-123"
      maxLength={7}
      disabled={isLoading}
      errorText={codeError}
      successText={getStatusText()}
      helpText="הכנס את קוד הגישה בפורמט XXX-XXX (3 תווים, מקף, 3 תווים) שקיבלת מהקבלן"
    />
  );
};
