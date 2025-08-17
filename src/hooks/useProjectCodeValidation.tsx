
import { useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { validateProjectCode as secureValidateProjectCode, sanitizeInput, logSecurityEvent } from '@/utils/security';
import { authLogger } from '@/utils/logger';

interface ProjectCodeValidation {
  isValid: boolean;
  projectId?: string;
  contractorId?: string;
  projectName?: string;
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

    // נרמל את הקוד לאותיות גדולות לפני בדיקת הפורמט
    const normalizedCode = sanitized.toUpperCase();
    
    if (!secureValidateProjectCode(normalizedCode)) {
      logSecurityEvent('Invalid project code format', { code: sanitized });
      return {
        isValid: false,
        errorMessage: 'קוד פרויקט חייב להיות 6 תווים אלפנומריים (אותיות וספרות באנגלית)'
      };
    }

    setIsValidating(true);
    
    try {
      const cleanCode = normalizedCode;
      authLogger.info('Validating project code', { cleanCode });

      // שימוש בפונקציה המאובטחת validate_project_code_secure
      const { data: validationData, error: validationError } = await supabase
        .rpc('validate_project_code_secure', { input_code: cleanCode });

      authLogger.debug('Project code validation result', { validationData, validationError });

      if (validationError) {
        authLogger.error('Error validating project code', validationError);
        
        // טיפול בשגיאות ספציפיות מהפונקציה
        if (validationError.message.includes('Invalid, inactive, or expired project code')) {
          return {
            isValid: false,
            errorMessage: 'קוד פרויקט לא תקין, לא פעיל או שפג תוקפו'
          };
        }
        
        return {
          isValid: false,
          errorMessage: 'שגיאה בבדיקת קוד הפרויקט'
        };
      }

      if (!validationData || validationData.length === 0) {
        authLogger.info('Project code not found or inactive');
        return {
          isValid: false,
          errorMessage: 'קוד פרויקט לא תקין או לא פעיל במערכת'
        };
      }

      const projectData = validationData[0];
      authLogger.info('Project code validation successful', { projectData });
      
      return {
        isValid: true,
        projectId: projectData.project_id,
        contractorId: projectData.contractor_id,
        projectName: projectData.project_name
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
