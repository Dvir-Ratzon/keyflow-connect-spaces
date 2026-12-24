
import { useState } from 'react';
import { validateProjectCode as secureValidateProjectCode, sanitizeInput, logSecurityEvent } from '@/utils/security';
import { authLogger } from '@/utils/logger';
import { validateProjectCodeOnServer } from '@/utils/projectCodeUtils';

interface ProjectCodeValidation {
  isValid: boolean;
  projectId?: string;
  contractorId?: string;
  projectName?: string;
  validatedCode?: string;
  errorMessage?: string;
}

export const useProjectCodeValidation = () => {
  const [isValidating, setIsValidating] = useState(false);

  const validateProjectCode = async (code: string): Promise<ProjectCodeValidation> => {
    // Client-side validation with security sanitization
    const sanitized = sanitizeInput(code);
    
    if (!sanitized) {
      logSecurityEvent('Invalid project code attempt', { code: 'empty' });
      return {
        isValid: false,
        errorMessage: 'קוד פרויקט נדרש'
      };
    }

    // Validate format (XXX-XXX)
    if (!secureValidateProjectCode(sanitized)) {
      logSecurityEvent('Invalid project code format', { code: sanitized });
      return {
        isValid: false,
        errorMessage: 'קוד פרויקט חייב להיות בפורמט XXX-XXX (3 תווים, מקף, 3 תווים)'
      };
    }

    setIsValidating(true);
    
    try {
      const project = await validateProjectCodeOnServer(sanitized);

      if (!project) {
        authLogger.info('Project code not found or inactive');
        return {
          isValid: false,
          errorMessage: 'קוד פרויקט לא תקין או לא פעיל במערכת'
        };
      }

      authLogger.info('Project code validation successful', {
        projectId: project.projectId,
        contractorId: project.contractorId
      });

      return {
        isValid: true,
        projectId: project.projectId,
        contractorId: project.contractorId,
        projectName: project.projectName,
        validatedCode: project.validatedCode
      };

    } catch (error: any) {
      authLogger.error('Unexpected error during validation', error);
      
      // טיפול בשגיאות ספציפיות
      if (error?.message?.includes('Invalid, inactive, or expired project code')) {
        return {
          isValid: false,
          errorMessage: 'קוד פרויקט לא תקין, לא פעיל או שפג תוקפו'
        };
      }
      
      return {
        isValid: false,
        errorMessage: 'שגיאה לא צפויה בבדיקת קוד הפרויקט'
      };
    } finally {
      setIsValidating(false);
    }
  };

  return {
    validateProjectCode,
    isValidating
  };
};
