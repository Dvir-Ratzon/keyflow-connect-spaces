
import { useState } from 'react';
import { toast } from 'sonner';
import { useAuthActions } from './useAuthActions';
import { supabase } from '@/integrations/supabase/client';

export const useSignupHandler = () => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { signUp } = useAuthActions();

  const handleSignup = async (data: {
    email: string;
    password: string;
    fullName: string;
    role: 'contractor' | 'tenant';
    projectCode?: string;
    unitNumber?: string;
  }) => {
    setIsSubmitting(true);
    
    console.log('useSignupHandler - Starting signup for:', data.email, 'with role:', data.role);
    console.log('useSignupHandler - Project code:', data.projectCode);
    
    try {
      if (data.role === 'tenant' && !data.projectCode?.trim()) {
        throw new Error('נדרש קוד פרויקט עבור דיירים');
      }

      // Validate project code before attempting signup
      if (data.role === 'tenant' && data.projectCode) {
        const codeToValidate = data.projectCode.toUpperCase().trim();
        console.log('useSignupHandler - Validating project code:', codeToValidate);
        
        const { data: validationData, error: validationError } = await supabase
          .from('project_codes')
          .select('id, is_active, expires_at')
          .eq('code', codeToValidate)
          .eq('is_active', true)
          .maybeSingle();

        if (validationError) {
          console.error('useSignupHandler - Validation error:', validationError);
          throw new Error('שגיאה בבדיקת קוד הפרויקט');
        }

        if (!validationData) {
          console.log('useSignupHandler - Project code not found or inactive');
          throw new Error('קוד הפרויקט שגוי או לא פעיל');
        }

        // Check if code is expired
        if (validationData.expires_at && new Date(validationData.expires_at) < new Date()) {
          console.log('useSignupHandler - Project code expired');
          throw new Error('קוד הפרויקט פג תוקף');
        }

        console.log('useSignupHandler - Project code validation successful');
      }

      const additionalData: any = {
        role: data.role
      };
      
      if (data.role === 'tenant' && data.projectCode) {
        additionalData.project_code = data.projectCode.toUpperCase().trim();
        console.log('useSignupHandler - Adding project code to metadata:', additionalData.project_code);
        
        if (data.unitNumber) {
          additionalData.unit_number = data.unitNumber.trim();
          console.log('useSignupHandler - Adding unit number to metadata:', additionalData.unit_number);
        }
      }

      console.log('useSignupHandler - Signup metadata:', additionalData);

      const { error } = await signUp(
        data.email,
        data.password,
        data.fullName,
        data.role,
        additionalData
      );

      if (error) {
        console.error('useSignupHandler - Signup error:', error);
        
        if (error.message.includes('User already registered')) {
          throw new Error('המשתמש כבר רשום במערכת');
        } else if (error.message.includes('Invalid project code')) {
          throw new Error('קוד הפרויקט שגוי או לא פעיל');
        } else if (error.message.includes('Password should be at least')) {
          throw new Error('הסיסמה חייבת להכיל לפחות 6 תווים');
        } else {
          throw new Error('שגיאה בהרשמה. אנא נסה שוב.');
        }
      }

      console.log('useSignupHandler - Signup successful');
      
      if (data.role === 'tenant') {
        toast.success('נרשמת בהצלחה! נא להתחבר עם הפרטים שלך');
        return { error: null, switchToLogin: true };
      } else {
        toast.success('נרשמת בהצלחה!');
        return { error: null };
      }
    } catch (err) {
      console.error('useSignupHandler - Signup exception:', err);
      throw err;
    } finally {
      setIsSubmitting(false);
    }
  };

  return {
    handleSignup,
    isSubmitting,
  };
};
