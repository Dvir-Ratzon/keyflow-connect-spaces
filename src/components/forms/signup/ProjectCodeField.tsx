
import { useState, useEffect } from 'react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { CheckCircle, AlertCircle, Loader2 } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { authLogger } from '@/utils/logger';

interface ProjectCodeFieldProps {
  value: string;
  onChange: (value: string) => void;
  isLoading?: boolean;
  onValidationChange?: (isValid: boolean, errorMessage: string) => void;
}

export const ProjectCodeField = ({ 
  value, 
  onChange, 
  isLoading = false,
  onValidationChange 
}: ProjectCodeFieldProps) => {
  const [isValidating, setIsValidating] = useState(false);
  const [validationStatus, setValidationStatus] = useState<{
    isValid: boolean;
    message: string;
    projectName?: string;
  } | null>(null);

  const validateProjectCode = async (code: string) => {
    if (!code.trim()) {
      const result = { isValid: false, message: '' };
      setValidationStatus(result);
      onValidationChange?.(result.isValid, result.message);
      return;
    }

    setIsValidating(true);
    authLogger.debug('Validating project code', { code: code.toUpperCase() });

    try {
      const { data, error } = await supabase
        .rpc('validate_project_code', { 
          input_code: code.toUpperCase().trim() 
        });

      if (error) {
        authLogger.error('Project code validation error', error, { code });
        const result = { 
          isValid: false, 
          message: 'שגיאה בבדיקת קוד הפרויקט' 
        };
        setValidationStatus(result);
        onValidationChange?.(result.isValid, result.message);
        return;
      }

      if (!data || data.length === 0) {
        authLogger.info('Project code not found', { code });
        const result = { 
          isValid: false, 
          message: 'קוד פרויקט לא תקין או לא פעיל' 
        };
        setValidationStatus(result);
        onValidationChange?.(result.isValid, result.message);
        return;
      }

      const projectData = data[0];
      authLogger.info('Project code validation successful', { 
        code,
        projectId: projectData.project_id,
        projectName: projectData.project_name
      });
      
      const result = {
        isValid: true,
        message: `קוד תקין - פרויקט: ${projectData.project_name}`,
        projectName: projectData.project_name
      };
      setValidationStatus(result);
      onValidationChange?.(result.isValid, '');
    } catch (error) {
      authLogger.error('Exception during project code validation', error, { code });
      const result = { 
        isValid: false, 
        message: 'שגיאה בבדיקת קוד הפרויקט' 
      };
      setValidationStatus(result);
      onValidationChange?.(result.isValid, result.message);
    } finally {
      setIsValidating(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      if (value.trim()) {
        validateProjectCode(value);
      } else {
        setValidationStatus(null);
        onValidationChange?.(false, '');
      }
    }, 500);

    return () => clearTimeout(timer);
  }, [value]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = e.target.value.toUpperCase();
    authLogger.debug('Project code input changed', { newValue });
    onChange(newValue);
  };

  const getValidationIcon = () => {
    if (isValidating) {
      return <Loader2 className="h-4 w-4 animate-spin text-blue-500" />;
    }
    
    if (validationStatus?.isValid) {
      return <CheckCircle className="h-4 w-4 text-green-500" />;
    }
    
    if (validationStatus && !validationStatus.isValid) {
      return <AlertCircle className="h-4 w-4 text-red-500" />;
    }
    
    return null;
  };

  const getValidationMessage = () => {
    if (validationStatus?.message) {
      return (
        <p className={`text-xs mt-1 text-right ${
          validationStatus.isValid ? 'text-green-600' : 'text-red-600'
        }`}>
          {validationStatus.message}
        </p>
      );
    }
    return null;
  };

  return (
    <div className="space-y-2">
      <Label 
        htmlFor="projectCode" 
        className="text-right block text-sm font-medium text-gray-700"
      >
        * קוד פרויקט
      </Label>
      <div className="relative">
        <Input
          id="projectCode"
          type="text"
          value={value}
          onChange={handleInputChange}
          required
          className="text-right h-12 border-gray-200 focus:border-green-500 focus:ring-green-500 pl-10 placeholder:text-right uppercase"
          placeholder="הזן קוד פרויקט"
          disabled={isLoading}
          dir="rtl"
          maxLength={10}
        />
        <div className="absolute left-3 top-1/2 transform -translate-y-1/2">
          {getValidationIcon()}
        </div>
      </div>
      {getValidationMessage()}
      <p className="text-xs text-gray-500 text-right">
        קבל את קוד הפרויקט מהקבלן שלך
      </p>
    </div>
  );
};
