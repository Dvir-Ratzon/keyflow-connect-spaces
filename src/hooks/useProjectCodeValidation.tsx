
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
      console.log('Validating project code:', code.toUpperCase());

      // First, check if the code exists and is active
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
          project:projects!project_codes_project_id_fkey(
            id,
            name,
            contractor_id,
            status
          )
        `)
        .eq('code', code.toUpperCase().trim())
        .eq('is_active', true)
        .maybeSingle();

      if (codeError) {
        console.error('Error validating project code:', codeError);
        return {
          isValid: false,
          errorMessage: 'שגיאה בבדיקת קוד הפרויקט'
        };
      }

      if (!codeData || !codeData.project) {
        console.log('Project code not found or inactive');
        return {
          isValid: false,
          errorMessage: 'קוד פרויקט לא תקין או לא פעיל'
        };
      }

      // Check if code is expired
      if (codeData.expires_at && new Date(codeData.expires_at) < new Date()) {
        console.log('Project code expired');
        return {
          isValid: false,
          errorMessage: 'קוד פרויקט פג תוקף'
        };
      }

      // Check if project has reached maximum tenants
      if (codeData.max_tenants && codeData.current_tenants >= codeData.max_tenants) {
        console.log('Project has reached maximum tenants');
        return {
          isValid: false,
          errorMessage: 'הפרויקט הגיע למספר הדיירים המקסימלי'
        };
      }

      // Validate that the contractor still exists and is active
      const { data: contractorData, error: contractorError } = await supabase
        .from('profiles')
        .select('id, role, full_name')
        .eq('id', codeData.project.contractor_id)
        .eq('role', 'contractor')
        .maybeSingle();

      if (contractorError || !contractorData) {
        console.log('Contractor not found or inactive');
        return {
          isValid: false,
          errorMessage: 'הקבלן המשויך לפרויקט לא נמצא או לא פעיל'
        };
      }

      console.log('Project code validation successful');
      return {
        isValid: true,
        projectId: codeData.project.id,
        contractorId: codeData.project.contractor_id,
        projectName: codeData.project.name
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
