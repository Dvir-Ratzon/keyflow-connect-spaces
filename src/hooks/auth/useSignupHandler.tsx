
import { useState } from 'react';
import { toast } from 'sonner';
import { useAuthActions } from './useAuthActions';
import { supabase } from '@/integrations/supabase/client';
import { useNavigate } from 'react-router-dom';
import { authLogger } from '@/utils/logger';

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
    
    authLogger.info('Starting signup process', {
      email: data.email,
      role: data.role,
      hasProjectCode: !!data.projectCode,
      hasUnitNumber: !!data.unitNumber,
      hasPhone: !!data.phone
    });
    
    try {
      if (data.role === 'tenant' && !data.projectCode?.trim()) {
        throw new Error('נדרש קוד פרויקט עבור דיירים');
      }

      // בדיקת קוד פרויקט עבור דיירים באמצעות הפונקציה המעודכנת
      if (data.role === 'tenant' && data.projectCode) {
        const codeToValidate = data.projectCode.toUpperCase().trim();
        authLogger.info('Validating project code for tenant signup', { projectCode: codeToValidate });
        
        try {
          const { data: validationData, error: validationError } = await supabase
            .rpc('validate_project_code_secure', { input_code: codeToValidate });

          authLogger.debug('Project code validation result', { 
            hasValidationData: !!validationData,
            validationDataLength: validationData?.length || 0,
            hasError: !!validationError
          });

          if (validationError) {
            authLogger.error('Project code validation error', validationError, { projectCode: codeToValidate });
            
            if (validationError.message.includes('Invalid, inactive, or expired project code')) {
              throw new Error('קוד פרויקט לא תקין, לא פעיל או שפג תוקפו');
            }
            
            throw new Error('שגיאה בבדיקת קוד הפרויקט');
          }

          if (!validationData || validationData.length === 0) {
            authLogger.warn('Project code not found or no validation data returned', { projectCode: codeToValidate });
            throw new Error('קוד הפרויקט שגוי או לא פעיל');
          }

          authLogger.info('Project code validation successful', { 
            projectCode: codeToValidate,
            projectId: validationData[0]?.project_id 
          });
        } catch (validationErr: any) {
          authLogger.error('Project code validation failed', validationErr, { projectCode: codeToValidate });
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
        authLogger.debug('Adding project code to metadata', { projectCode: additionalData.project_code });
        
        if (data.unitNumber?.trim()) {
          additionalData.unit_number = data.unitNumber.trim();
          authLogger.debug('Adding unit number to metadata', { unitNumber: additionalData.unit_number });
        }
      }

      // Add contractor-specific data
      if (data.role === 'contractor') {
        additionalData.company_name = data.fullName;
        additionalData.company_email = data.email;
        
        if (data.phone) {
          additionalData.company_phone = data.phone;
        }
        
        authLogger.debug('Adding contractor branding metadata', {
          hasCompanyName: !!additionalData.company_name,
          hasCompanyPhone: !!additionalData.company_phone,
          hasCompanyEmail: !!additionalData.company_email
        });
      }

      authLogger.debug('Final signup metadata prepared', { 
        role: additionalData.role,
        hasPhone: !!additionalData.phone,
        hasProjectCode: !!additionalData.project_code,
        hasUnitNumber: !!additionalData.unit_number
      });

      const { error } = await signUp(
        data.email,
        data.password,
        data.fullName,
        data.role,
        additionalData
      );

      if (error) {
        authLogger.error('Signup error occurred', error, { email: data.email, role: data.role });
        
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

      authLogger.info('Signup successful, attempting automatic login', { email: data.email, role: data.role });
      
      // התחברות אוטומטית לאחר הרשמה מוצלחת
      try {
        const { data: loginData, error: loginError } = await supabase.auth.signInWithPassword({
          email: data.email,
          password: data.password,
        });

        if (loginError) {
          authLogger.warn('Auto-login failed after signup', { loginError: loginError.message, email: data.email });
          toast.success('נרשמת בהצלחה! נא להתחבר עם הפרטים שלך');
          return { error: null, switchToLogin: true };
        }

        if (loginData?.user && loginData?.session) {
          authLogger.info('Auto-login successful, navigating to dashboard', { 
            userId: loginData.user.id, 
            role: data.role 
          });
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
          authLogger.warn('Auto-login returned no user or session data', { email: data.email });
          toast.success('נרשמת בהצלחה! נא להתחבר עם הפרטים שלך');
          return { error: null, switchToLogin: true };
        }
      } catch (loginErr) {
        authLogger.error('Auto-login exception occurred', loginErr, { email: data.email });
        toast.success('נרשמת בהצלחה! נא להתחבר עם הפרטים שלך');
        return { error: null, switchToLogin: true };
      }
    } catch (err: any) {
      authLogger.error('Signup process exception', err, { email: data.email, role: data.role });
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
