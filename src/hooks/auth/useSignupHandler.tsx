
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
    
    try {
      if (data.role === 'tenant' && !data.projectCode?.trim()) {
        throw new Error('נדרש קוד פרויקט עבור דיירים');
      }

      // בדיקת קוד פרויקט עבור דיירים - בדיקה מפורטת יותר
      if (data.role === 'tenant' && data.projectCode) {
        const codeToValidate = data.projectCode.toUpperCase().trim();
        console.log('useSignupHandler - Validating project code:', codeToValidate);
        
        // בדיקה מפורטת עם לוגים נוספים
        const { data: validationData, error: validationError } = await supabase
          .from('project_codes')
          .select(`
            id, 
            is_active, 
            expires_at,
            projects!inner(id, name, contractor_id)
          `)
          .eq('code', codeToValidate)
          .eq('is_active', true)
          .maybeSingle();

        console.log('useSignupHandler - Validation result:', { validationData, validationError });

        if (validationError) {
          console.error('useSignupHandler - Validation error:', validationError);
          
          // בדיקה נוספת אם בכלל יש קודים במערכת
          const { data: allCodes, error: allCodesError } = await supabase
            .from('project_codes')
            .select('code, is_active')
            .limit(10);
            
          console.log('useSignupHandler - All codes check:', { allCodes, allCodesError });
          
          throw new Error('שגיאה בבדיקת קוד הפרויקט');
        }

        if (!validationData || !validationData.projects) {
          console.log('useSignupHandler - Project code not found. Checking what codes exist...');
          
          // בדיקה מה יש במערכת
          const { data: existingCodes, error: existingCodesError } = await supabase
            .from('project_codes')
            .select('code, is_active, project_id')
            .eq('is_active', true);
            
          console.log('useSignupHandler - Existing active codes:', { existingCodes, existingCodesError });
          
          throw new Error('קוד הפרויקט שגוי או לא פעיל');
        }

        // בדיקה אם הקוד פג תוקף
        if (validationData.expires_at && new Date(validationData.expires_at) < new Date()) {
          console.log('useSignupHandler - Project code expired');
          throw new Error('קוד הפרויקט פג תוקף');
        }

        console.log('useSignupHandler - Project code validation successful');
      }

      const additionalData: any = {
        role: data.role,
        full_name: data.fullName
      };
      
      if (data.role === 'tenant' && data.projectCode) {
        additionalData.project_code = data.projectCode.toUpperCase().trim();
        console.log('useSignupHandler - Adding project code to metadata:', additionalData.project_code);
        
        if (data.unitNumber) {
          additionalData.unit_number = data.unitNumber.trim();
          console.log('useSignupHandler - Adding unit number to metadata:', additionalData.unit_number);
        }
      }

      // עבור קבלנים, הוספת מידע מיתוג חברה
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

      // הוספת טלפון תמיד אם סופק
      if (data.phone) {
        additionalData.phone = data.phone;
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
