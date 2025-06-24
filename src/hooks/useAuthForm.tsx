
import { useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { toast } from 'sonner';

export const useAuthForm = () => {
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { signIn, signUp } = useAuth();

  const clearError = () => setError('');

  const handleLogin = async (data: { email: string; password: string }) => {
    setIsSubmitting(true);
    setError('');
    
    console.log('useAuthForm - Attempting login for:', data.email);
    
    try {
      const { error } = await signIn(data.email, data.password);
      if (error) {
        console.error('useAuthForm - Login error:', error);
        
        if (error.message.includes('Invalid login credentials')) {
          setError('כתובת האימייל או הסיסמה שגויים');
        } else if (error.message.includes('Email not confirmed')) {
          setError('יש לאמת את כתובת האימייל לפני הכניסה למערכת');
        } else {
          setError('שגיאה בהתחברות. אנא נסה שוב.');
        }
        return { error };
      }
      
      console.log('useAuthForm - Login successful');
      toast.success('התחברת בהצלחה!');
      return { error: null };
    } catch (err) {
      console.error('useAuthForm - Login exception:', err);
      setError('שגיאה בהתחברות. אנא נסה שוב.');
      return { error: err };
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSignup = async (data: {
    email: string;
    password: string;
    fullName: string;
    role: 'contractor' | 'tenant';
    projectCode?: string;
    unitNumber?: string;
  }) => {
    setIsSubmitting(true);
    setError('');
    
    console.log('useAuthForm - Attempting signup for:', data.email, 'with role:', data.role);
    console.log('useAuthForm - Project code:', data.projectCode);
    
    try {
      // For tenants, project code is required
      if (data.role === 'tenant' && !data.projectCode?.trim()) {
        setError('נדרש קוד פרויקט עבור דיירים');
        return { error: new Error('Project code required') };
      }

      const additionalData: any = {};
      
      if (data.role === 'tenant' && data.projectCode) {
        additionalData.project_code = data.projectCode.toUpperCase().trim();
        console.log('useAuthForm - Adding project code to metadata:', additionalData.project_code);
        
        if (data.unitNumber) {
          additionalData.unit_number = data.unitNumber.trim();
          console.log('useAuthForm - Adding unit number to metadata:', additionalData.unit_number);
        }
      }

      const { error } = await signUp(
        data.email,
        data.password,
        data.fullName,
        data.role,
        additionalData
      );

      if (error) {
        console.error('useAuthForm - Signup error:', error);
        
        if (error.message.includes('User already registered')) {
          setError('המשתמש כבר רשום במערכת');
          return { error, switchToLogin: true };
        } else if (error.message.includes('Invalid project code')) {
          setError('קוד הפרויקט שגוי או לא פעיל');
        } else if (error.message.includes('Password should be at least')) {
          setError('הסיסמה חייבת להכיל לפחות 6 תווים');
        } else {
          setError('שגיאה בהרשמה. אנא נסה שוב.');
        }
        return { error };
      }

      console.log('useAuthForm - Signup successful');
      
      if (data.role === 'tenant') {
        toast.success('נרשמת בהצלחה! נא להתחבר עם הפרטים שלך');
        return { error: null, switchToLogin: true };
      } else {
        toast.success('נרשמת בהצלחה!');
        return { error: null };
      }
    } catch (err) {
      console.error('useAuthForm - Signup exception:', err);
      setError('שגיאה בהרשמה. אנא נסה שוב.');
      return { error: err };
    } finally {
      setIsSubmitting(false);
    }
  };

  return {
    error,
    isSubmitting,
    handleLogin,
    handleSignup,
    clearError,
  };
};
