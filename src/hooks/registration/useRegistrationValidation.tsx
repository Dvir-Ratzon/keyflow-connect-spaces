
import { supabase } from '@/integrations/supabase/client';
import { useProjectCodeValidation } from '@/hooks/useProjectCodeValidation';

export const useRegistrationValidation = () => {
  const { validateProjectCode } = useProjectCodeValidation();

  const validateRegistrationData = async (data: {
    email: string;
    password: string;
    fullName: string;
    projectCode: string;
    phone: string;
  }) => {
    if (!data.phone || !data.phone.trim()) {
      throw new Error('מספר טלפון נדרש');
    }

    const validation = await validateProjectCode(data.projectCode);
    
    if (!validation.isValid) {
      throw new Error(validation.errorMessage || 'קוד פרויקט לא תקין');
    }

    if (!validation.projectId || !validation.contractorId) {
      throw new Error('לא ניתן לאתר את פרטי הפרויקט');
    }

    return validation;
  };

  const checkExistingUser = async (email: string) => {
    const { data: existingUser, error: userCheckError } = await supabase
      .from('profiles')
      .select('id, email')
      .eq('email', email.toLowerCase().trim())
      .maybeSingle();

    if (existingUser) {
      throw new Error('משתמש עם כתובת אימייל זו כבר רשום במערכת');
    }

    return { existingUser, userCheckError };
  };

  return {
    validateRegistrationData,
    checkExistingUser
  };
};
