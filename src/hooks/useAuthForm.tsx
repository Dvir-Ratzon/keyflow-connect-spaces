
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
    
    console.log('useAuthForm - Starting login process for:', data.email);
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
        console.log('useAuthForm - Signout error (expected):', err);
      }

      // Wait a bit for cleanup to complete
      await new Promise(resolve => setTimeout(resolve, 100));

      // Attempt authentication
      console.log('useAuthForm - Attempting authentication...');
      const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
        email: data.email,
        password: data.password,
      });

      if (authError) {
        console.error('useAuthForm - Authentication failed:', authError);
        
        if (authError.message.includes('Invalid login credentials')) {
          setError('כתובת האימייל או הסיסמה שגויים');
        } else if (authError.message.includes('Email not confirmed')) {
          setError('יש לאמת את כתובת האימייל לפני הכניסה למערכת');
        } else {
          setError('שגיאה בהתחברות. אנא נסה שוב.');
        }
        return { error: authError };
      }

      if (!authData?.user) {
        console.error('useAuthForm - No user data returned from authentication');
        setError('שגיאה בהתחברות. אנא נסה שוב.');
        return { error: new Error('No user data') };
      }

      console.log('useAuthForm - Authentication successful for user:', authData.user.id);

      // If role validation is required, fetch and validate profile
      if (expectedRole) {
        console.log('useAuthForm - Role validation required, fetching profile...');
        
        // Fetch profile with robust retry logic
        const profile = await fetchProfileWithRetry(authData.user.id, expectedRole);
        
        if (!profile) {
          console.error('useAuthForm - Profile fetch failed after retries');
          await supabase.auth.signOut({ scope: 'global' });
          setError('לא ניתן לטעון את פרטי המשתמש. אנא נסה שוב.');
          return { error: new Error('Profile fetch failed') };
        }

        console.log('useAuthForm - Profile loaded successfully:', profile);
        console.log('useAuthForm - Profile role:', profile.role, 'Expected role:', expectedRole);

        // Validate role with exact string comparison
        if (profile.role !== expectedRole) {
          console.error('useAuthForm - Role mismatch. Expected:', expectedRole, 'Got:', profile.role);
          await supabase.auth.signOut({ scope: 'global' });
          
          if (expectedRole === 'tenant') {
            setError('אינך רשום כדייר במערכת. אנא השתמש בכניסה לקבלנים או הירשם כדייר.');
          } else {
            setError('אינך רשום כקבלן במערכת. אנא השתמש בכניסה לדיירים או הירשם כקבלן.');
          }
          return { error: new Error('Role mismatch') };
        }

        console.log('useAuthForm - Role validation successful');
      }
      
      console.log('useAuthForm - Login process completed successfully');
      toast.success('התחברת בהצלחה!');
      
      // Add small delay before redirect to ensure auth state is fully set
      await new Promise(resolve => setTimeout(resolve, 200));
      
      // Direct navigation to role-specific dashboard
      if (expectedRole === 'contractor') {
        console.log('useAuthForm - Redirecting to contractor dashboard');
        window.location.replace('/contractor');
      } else if (expectedRole === 'tenant') {
        console.log('useAuthForm - Redirecting to tenant dashboard');
        window.location.replace('/tenant');
      } else {
        // Fallback - determine role and redirect
        console.log('useAuthForm - No expected role, determining from profile...');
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

  // Robust profile fetching with retry logic
  const fetchProfileWithRetry = async (userId: string, expectedRole: string, maxRetries = 10) => {
    console.log('useAuthForm - fetchProfileWithRetry starting for user:', userId);
    
    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      console.log(`useAuthForm - Profile fetch attempt ${attempt}/${maxRetries}`);
      
      try {
        // Add progressive delay between attempts
        if (attempt > 1) {
          const delay = Math.min(1000 * attempt, 3000); // Max 3 seconds
          console.log(`useAuthForm - Waiting ${delay}ms before retry...`);
          await new Promise(resolve => setTimeout(resolve, delay));
        }

        const { data: profile, error: profileError } = await supabase
          .from('profiles')
          .select('id, email, full_name, role, phone, company_name, created_at, updated_at')
          .eq('id', userId)
          .single();

        if (profileError) {
          console.error(`useAuthForm - Profile fetch attempt ${attempt} failed:`, profileError);
          
          // For certain errors, don't retry
          if (profileError.code === 'PGRST116' && attempt >= 5) {
            console.error('useAuthForm - Profile not found after multiple attempts');
            return null;
          }
          
          // Continue to next attempt
          continue;
        }

        if (!profile) {
          console.warn(`useAuthForm - No profile data returned on attempt ${attempt}`);
          continue;
        }

        // Validate profile has required fields
        if (!profile.role) {
          console.warn(`useAuthForm - Profile missing role field on attempt ${attempt}:`, profile);
          continue;
        }

        console.log(`useAuthForm - Profile fetch successful on attempt ${attempt}:`, profile);
        return profile;
        
      } catch (error) {
        console.error(`useAuthForm - Profile fetch attempt ${attempt} threw exception:`, error);
        
        // For network errors, continue retrying
        if (attempt === maxRetries) {
          console.error('useAuthForm - All profile fetch attempts failed');
          return null;
        }
      }
    }
    
    console.error('useAuthForm - Profile fetch failed after all retries');
    return null;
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
    
    console.log('useAuthForm - Starting signup for:', data.email, 'with role:', data.role);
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
