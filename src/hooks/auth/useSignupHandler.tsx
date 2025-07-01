
import { useState } from 'react';
import { toast } from 'sonner';
import { useAuthActions } from './useAuthActions';
import { supabase } from '@/integrations/supabase/client';
import { useNavigate } from 'react-router-dom';

export const useSignupHandler = () => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { signUp } = useAuthActions();
  const navigate = useNavigate();

  const handleSignup = async (data: {
    email: string;
    password: string;
    fullName: string;
    role: 'contractor' | 'tenant';
    projectCode?: string;
    unitNumber?: string;
    phone?: string;
  }) => {
    setIsSubmitting(true);
    
    console.log('useSignupHandler - Starting signup for:', data.email, 'with role:', data.role);
    console.log('useSignupHandler - Project code:', data.projectCode);
    console.log('useSignupHandler - Unit number:', data.unitNumber);
    console.log('useSignupHandler - Phone:', data.phone);
    
    try {
      if (data.role === 'tenant' && !data.projectCode?.trim()) {
        throw new Error('נדרש קוד פרויקט עבור דיירים');
      }

      // בדיקת קוד פרויקט עבור דיירים באמצעות הפונקציה המעודכנת
      if (data.role === 'tenant' && data.projectCode) {
        const codeToValidate = data.projectCode.toUpperCase().trim();
        console.log('useSignupHandler - Validating project code:', codeToValidate);
        
        try {
          const { data: validationData, error: validationError } = await supabase
            .rpc('validate_project_code', { input_code: codeToValidate });

          console.log('useSignupHandler - Validation result:', { validationData, validationError });

          if (validationError) {
            console.error('useSignupHandler - Validation error:', validationError);
            
            if (validationError.message.includes('Invalid, inactive, or expired project code')) {
              throw new Error('קוד פרויקט לא תקין, לא פעיל או שפג תוקפו');
            }
            
            throw new Error('שגיאה בבדיקת קוד הפרויקט');
          }

          if (!validationData || validationData.length === 0) {
            console.log('useSignupHandler - Project code not found');
            throw new Error('קוד הפרויקט שגוי או לא פעיל');
          }

          console.log('useSignupHandler - Project code validation successful:', validationData[0]);
        } catch (validationErr: any) {
          console.error('useSignupHandler - Project code validation failed:', validationErr);
          throw new Error(validationErr.message || 'קוד הפרויקט שגוי או לא פעיל');
        }
      }

      // Build metadata object with all necessary information
      const additionalData: any = {
        role: data.role,
        full_name: data.fullName
      };
      
      // Add phone if provided
      if (data.phone) {
        additionalData.phone = data.phone;
      }
      
      // Add tenant-specific data
      if (data.role === 'tenant' && data.projectCode) {
        additionalData.project_code = data.projectCode.toUpperCase().trim();
        console.log('useSignupHandler - Adding project code to metadata:', additionalData.project_code);
        
        if (data.unitNumber?.trim()) {
          additionalData.unit_number = data.unitNumber.trim();
          console.log('useSignupHandler - Adding unit number to metadata:', additionalData.unit_number);
        }
      }

      // Add contractor-specific data
      if (data.role === 'contractor') {
        additionalData.company_name = data.fullName;
        additionalData.company_email = data.email;
        
        if (data.phone) {
          additionalData.company_phone = data.phone;
        }
        
        console.log('useSignupHandler - Adding contractor branding metadata:', {
          company_name: additionalData.company_name,
          company_phone: additionalData.company_phone,
          company_email: additionalData.company_email
        });
      }

      console.log('useSignupHandler - Final signup metadata:', additionalData);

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

      console.log('useSignupHandler - Signup successful, attempting automatic login');
      
      // התחברות אוטומטית לאחר הרשמה מוצלחת
      try {
        const { data: loginData, error: loginError } = await supabase.auth.signInWithPassword({
          email: data.email,
          password: data.password,
        });

        if (loginError) {
          console.error('useSignupHandler - Auto-login error:', loginError);
          toast.success('נרשמת בהצלחה! נא להתחבר עם הפרטים שלך');
          return { error: null, switchToLogin: true };
        }

        if (loginData?.user && loginData?.session) {
          console.log('useSignupHandler - Auto-login successful, navigating to dashboard');
          toast.success('נרשמת בהצלחה! מועבר לדשבורד...');
          
          // מעבר לדשבורד המתאים לאחר השהיה קצרה
          setTimeout(() => {
            if (data.role === 'contractor') {
              navigate('/contractor', { replace: true });
            } else {
              navigate('/tenant', { replace: true });
            }
          }, 1000);
          
          return { error: null, autoLoggedIn: true };
        } else {
          console.warn('useSignupHandler - Auto-login returned no user/session');
          toast.success('נרשמת בהצלחה! נא להתחבר עם הפרטים שלך');
          return { error: null, switchToLogin: true };
        }
      } catch (loginErr) {
        console.error('useSignupHandler - Auto-login exception:', loginErr);
        toast.success('נרשמת בהצלחה! נא להתחבר עם הפרטים שלך');
        return { error: null, switchToLogin: true };
      }
    } catch (err: any) {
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
