
import { useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';

export const useAuthForm = () => {
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { signIn, signUp } = useAuth();

  const clearError = () => setError('');

  const handleLogin = async (data: { email: string; password: string }, expectedRole?: 'contractor' | 'tenant') => {
    setIsSubmitting(true);
    setError('');
    
    console.log('useAuthForm - Attempting login for:', data.email);
    console.log('useAuthForm - Expected role:', expectedRole);
    
    try {
      // First, validate credentials WITHOUT triggering auth state change
      const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
        email: data.email,
        password: data.password,
      });

      if (authError) {
        console.error('useAuthForm - Login error:', authError);
        
        // Sign out immediately to prevent any auth state flash
        await supabase.auth.signOut();
        
        if (authError.message.includes('Invalid login credentials')) {
          setError('כתובת האימייל או הסיסמה שגויים');
        } else if (authError.message.includes('Email not confirmed')) {
          setError('יש לאמת את כתובת האימייל לפני הכניסה למערכת');
        } else {
          setError('שגיאה בהתחברות. אנא נסה שוב.');
        }
        return { error: authError };
      }

      // If expectedRole is provided, validate user role BEFORE any state updates
      if (expectedRole && authData.user) {
        console.log('useAuthForm - Validating role for user:', authData.user.id);
        
        const { data: profile, error: profileError } = await supabase
          .from('profiles')
          .select('role')
          .eq('id', authData.user.id)
          .single();

        if (profileError) {
          console.error('useAuthForm - Error fetching profile:', profileError);
          // Sign out immediately to prevent flash
          await supabase.auth.signOut();
          setError('שגיאה בטעינת פרטי המשתמש. אנא נסה שוב.');
          return { error: profileError };
        }

        if (profile.role !== expectedRole) {
          console.log('useAuthForm - Role mismatch. Expected:', expectedRole, 'Got:', profile.role);
          // Sign out immediately to prevent flash
          await supabase.auth.signOut();
          
          if (expectedRole === 'tenant') {
            setError('אינך רשום כדייר במערכת. אנא השתמש בכניסה לקבלנים או הירשם כדייר.');
          } else {
            setError('אינך רשום כקבלן במערכת. אנא השתמש בכניסה לדיירים או הירשם כקבלן.');
          }
          return { error: new Error('Role mismatch') };
        }

        console.log('useAuthForm - Role validation successful:', profile.role);
      }
      
      console.log('useAuthForm - Login successful');
      toast.success('התחברת בהצלחה!');
      
      // Role-based redirects - contractors to /contractor, tenants to /tenant
      if (expectedRole === 'contractor') {
        window.location.href = '/contractor';
      } else if (expectedRole === 'tenant') {
        window.location.href = '/tenant';
      } else {
        // Default redirect based on actual role when no expected role specified
        const { data: profile } = await supabase
          .from('profiles')
          .select('role')
          .eq('id', authData.user.id)
          .single();
        
        if (profile?.role === 'contractor') {
          window.location.href = '/contractor';
        } else if (profile?.role === 'admin') {
          window.location.href = '/admin';
        } else {
          window.location.href = '/tenant';
        }
      }
      
      return { error: null };
    } catch (err) {
      console.error('useAuthForm - Login exception:', err);
      // Ensure user is signed out on any error
      await supabase.auth.signOut();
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
