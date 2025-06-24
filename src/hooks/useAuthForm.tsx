
import { useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';

export const useAuthForm = () => {
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { signUp } = useAuth();

  const clearError = () => setError('');

  const handleLogin = async (data: { email: string; password: string }, expectedRole?: 'contractor' | 'tenant') => {
    setIsSubmitting(true);
    setError('');
    
    console.log('useAuthForm - Attempting login for:', data.email);
    console.log('useAuthForm - Expected role:', expectedRole);
    
    try {
      // Clean up any existing auth state
      localStorage.removeItem('supabase.auth.token');
      Object.keys(localStorage).forEach((key) => {
        if (key.startsWith('supabase.auth.') || key.includes('sb-')) {
          localStorage.removeItem(key);
        }
      });

      // Sign out any existing session
      try {
        await supabase.auth.signOut({ scope: 'global' });
      } catch (err) {
        console.log('Signout error (expected):', err);
      }

      // Attempt authentication
      const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
        email: data.email,
        password: data.password,
      });

      if (authError) {
        console.error('useAuthForm - Login error:', authError);
        
        if (authError.message.includes('Invalid login credentials')) {
          setError('כתובת האימייל או הסיסמה שגויים');
        } else if (authError.message.includes('Email not confirmed')) {
          setError('יש לאמת את כתובת האימייל לפני הכניסה למערכת');
        } else {
          setError('שגיאה בהתחברות. אנא נסה שוב.');
        }
        return { error: authError };
      }

      // Wait for profile to be fully loaded if expectedRole is provided
      if (expectedRole && authData.user) {
        console.log('useAuthForm - Validating role for user:', authData.user.id);
        
        // Wait a bit longer for profile to be fetched and add retry logic
        let profile = null;
        let retryCount = 0;
        const maxRetries = 5;
        
        while (!profile && retryCount < maxRetries) {
          const { data: profileData, error: profileError } = await supabase
            .from('profiles')
            .select('role, full_name, email')
            .eq('id', authData.user.id)
            .single();

          if (profileError) {
            console.error('useAuthForm - Error fetching profile (attempt ' + (retryCount + 1) + '):', profileError);
            
            if (retryCount === maxRetries - 1) {
              await supabase.auth.signOut({ scope: 'global' });
              setError('שגיאה בטעינת פרטי המשתמש. אנא נסה שוב.');
              return { error: profileError };
            }
            
            // Wait before retrying
            await new Promise(resolve => setTimeout(resolve, 500));
            retryCount++;
            continue;
          }

          profile = profileData;
          break;
        }

        if (!profile) {
          console.error('useAuthForm - No profile found after retries');
          await supabase.auth.signOut({ scope: 'global' });
          setError('לא נמצאו פרטי משתמש. אנא נסה שוב.');
          return { error: new Error('Profile not found') };
        }

        console.log('useAuthForm - Profile loaded:', profile);
        console.log('useAuthForm - Profile role:', profile.role);
        console.log('useAuthForm - Expected role:', expectedRole);

        // Validate role with exact string comparison
        if (profile.role !== expectedRole) {
          console.log('useAuthForm - Role mismatch. Expected:', expectedRole, 'Got:', profile.role);
          await supabase.auth.signOut({ scope: 'global' });
          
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
      
      // Direct navigation to role-specific dashboard - no intermediate redirects
      if (expectedRole === 'contractor') {
        window.location.replace('/contractor');
      } else if (expectedRole === 'tenant') {
        window.location.replace('/tenant');
      } else {
        // Fallback - determine role and redirect
        const { data: profile } = await supabase
          .from('profiles')
          .select('role')
          .eq('id', authData.user.id)
          .single();
        
        if (profile?.role === 'contractor') {
          window.location.replace('/contractor');
        } else if (profile?.role === 'admin') {
          window.location.replace('/admin');
        } else {
          window.location.replace('/tenant');
        }
      }
      
      return { error: null };
    } catch (err) {
      console.error('useAuthForm - Login exception:', err);
      await supabase.auth.signOut({ scope: 'global' });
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

      const additionalData: any = {
        role: data.role // Ensure role is explicitly set in metadata
      };
      
      if (data.role === 'tenant' && data.projectCode) {
        additionalData.project_code = data.projectCode.toUpperCase().trim();
        console.log('useAuthForm - Adding project code to metadata:', additionalData.project_code);
        
        if (data.unitNumber) {
          additionalData.unit_number = data.unitNumber.trim();
          console.log('useAuthForm - Adding unit number to metadata:', additionalData.unit_number);
        }
      }

      console.log('useAuthForm - Signup metadata:', additionalData);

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
