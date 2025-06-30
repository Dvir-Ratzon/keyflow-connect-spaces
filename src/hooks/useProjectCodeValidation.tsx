
import { useState } from 'react';
import { supabase } from '@/integrations/supabase/client';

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
    if (!code || code.trim().length !== 6) {
      return {
        isValid: false,
        errorMessage: 'קוד פרויקט חייב להכיל 6 תווים בדיוק'
      };
    }

    setIsValidating(true);
    
    try {
      const cleanCode = code.toUpperCase().trim();
      console.log('Validating project code:', cleanCode);

      // בדיקה מפורטת - בדיקת קוד פרויקט עם הפרויקט המקושר
      const { data: codeData, error: codeError } = await supabase
        .from('project_codes')
        .select(`
          id,
          project_id,
          code,
          is_active,
          expires_at,
          max_tenants,
          current_tenants,
          projects!inner(
            id,
            name,
            contractor_id,
            status
          )
        `)
        .eq('code', cleanCode)
        .eq('is_active', true)
        .maybeSingle();

      console.log('Project code validation query result:', { codeData, codeError });

      if (codeError) {
        console.error('Error validating project code:', codeError);
        return {
          isValid: false,
          errorMessage: 'שגיאה בבדיקת קוד הפרויקט'
        };
      }

      if (!codeData || !codeData.projects) {
        console.log('Project code not found or inactive');
        return {
          isValid: false,
          errorMessage: 'קוד פרויקט לא תקין או לא פעיל במערכת'
        };
      }

      // בדיקה אם הקוד פג תוקף
      if (codeData.expires_at && new Date(codeData.expires_at) < new Date()) {
        console.log('Project code expired');
        return {
          isValid: false,
          errorMessage: 'קוד פרויקט פג תוקף'
        };
      }

      // בדיקה אם הפרויקט הגיע למספר הדיירים המקסימלי
      if (codeData.max_tenants && codeData.current_tenants >= codeData.max_tenants) {
        console.log('Project has reached maximum tenants');
        return {
          isValid: false,
          errorMessage: 'הפרויקט הגיע למספר הדיירים המקסימלי'
        };
      }

      console.log('Project code validation successful for code:', cleanCode);
      return {
        isValid: true,
        projectId: codeData.projects.id,
        contractorId: codeData.projects.contractor_id,
        projectName: codeData.projects.name
      };

    } catch (error) {
      console.error('Unexpected error during validation:', error);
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
