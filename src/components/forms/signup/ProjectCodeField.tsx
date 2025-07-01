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
    if (trimmedCode.length !== 6) {
      const error = 'קוד פרויקט חייב להכיל 6 תווים בדיוק';
      setCodeError(error);
      setCodeValidated(false);
      onValidationChange(false, error);
      return false;
    }
    if (!/^[A-Z0-9]+$/i.test(trimmedCode)) {
      const error = 'קוד פרויקט יכול להכיל רק אותיות באנגלית ומספרים';
      setCodeError(error);
      setCodeValidated(false);
      onValidationChange(false, error);
      return false;
    }

    if (trimmedCode.length === 6) {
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
    const filteredValue = rawValue.replace(/[^A-Za-z0-9]/g, '');
    const uppercaseValue = filteredValue.toUpperCase();
    
    if (uppercaseValue.length <= 6) {
      onChange(uppercaseValue);
      setCodeValidated(false);
      if (codeError) {
        setCodeError('');
      }
      
      if (uppercaseValue.length === 6) {
        validateProjectCodeInput(uppercaseValue);
      }
    }
  };

  const fieldClassName = `text-center font-mono tracking-widest ${
    codeError ? 'border-red-500 focus:border-red-500 focus:ring-red-500' : 
    codeValidated ? 'border-green-500 bg-green-50' : ''
  } ${isValidatingCode ? 'bg-yellow-50' : ''}`;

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
      placeholder="הקלד את קוד הפרוייקט כאן..."
      maxLength={6}
      disabled={isLoading}
      dir="ltr"
      errorText={codeError}
      successText={getStatusText()}
      helpText="הכנס את קוד הגישה בן 6 התווים (אותיות גדולות באנגלית ומספרים) שקיבלת מהקבלן"
    />
  );
};
