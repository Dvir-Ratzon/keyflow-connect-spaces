
import { useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { useProfileFetcher } from './useProfileFetcher';

export const useLoginHandler = () => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { fetchProfileWithRetry } = useProfileFetcher();

  const handleLogin = async (data: { email: string; password: string }, expectedRole?: 'contractor' | 'tenant') => {
    setIsSubmitting(true);
    
    console.log('useLoginHandler - Starting login process for:', data.email);
    console.log('useLoginHandler - Expected role:', expectedRole);
    
    try {
      // Clean up any existing auth state
      localStorage.removeItem('supabase.auth.token');
      Object.keys(localStorage).forEach((key) => {
        if (key.startsWith('supabase.auth.') || key.includes('sb-')) {
          localStorage.removeItem(key);
        }
      });

      try {
        await supabase.auth.signOut({ scope: 'global' });
      } catch (err) {
        console.log('useLoginHandler - Signout error (expected):', err);
      }

      await new Promise(resolve => setTimeout(resolve, 100));

      console.log('useLoginHandler - Attempting authentication...');
      const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
        email: data.email,
        password: data.password,
      });

      if (authError) {
        console.error('useLoginHandler - Authentication failed:', authError);
        
        if (authError.message.includes('Invalid login credentials')) {
          throw new Error('כתובת האימייל או הסיסמה שגויים');
        } else if (authError.message.includes('Email not confirmed')) {
          throw new Error('יש לאמת את כתובת האימייל לפני הכניסה למערכת');
        } else {
          throw new Error('שגיאה בהתחברות. אנא נסה שוב.');
        }
      }

      if (!authData?.user) {
        console.error('useLoginHandler - No user data returned from authentication');
        throw new Error('שגיאה בהתחברות. אנא נסה שוב.');
      }

      console.log('useLoginHandler - Authentication successful for user:', authData.user.id);

      if (expectedRole) {
        console.log('useLoginHandler - Role validation required, fetching profile...');
        
        const profile = await fetchProfileWithRetry(authData.user.id, expectedRole);
        
        if (!profile) {
          console.error('useLoginHandler - Profile fetch failed after retries');
          await supabase.auth.signOut({ scope: 'global' });
          throw new Error('לא ניתן לטעון את פרטי המשתמש. אנא נסה שוב.');
        }

        console.log('useLoginHandler - Profile loaded successfully:', profile);
        console.log('useLoginHandler - Profile role:', profile.role, 'Expected role:', expectedRole);

        if (profile.role !== expectedRole) {
          console.error('useLoginHandler - Role mismatch. Expected:', expectedRole, 'Got:', profile.role);
          await supabase.auth.signOut({ scope: 'global' });
          
          if (expectedRole === 'tenant') {
            throw new Error('אינך רשום כדייר במערכת. אנא השתמש בכניסה לקבלנים או הירשם כדייר.');
          } else {
            throw new Error('אינך רשום כקבלן במערכת. אנא השתמש בכניסה לדיירים או הירשם כקבלן.');
          }
        }

        console.log('useLoginHandler - Role validation successful');
      }
      
      console.log('useLoginHandler - Login process completed successfully');
      toast.success('התחברת בהצלחה!');
      
      await new Promise(resolve => setTimeout(resolve, 200));
      
      if (expectedRole === 'contractor') {
        console.log('useLoginHandler - Redirecting to contractor dashboard');
        window.location.replace('/contractor');
      } else if (expectedRole === 'tenant') {
        console.log('useLoginHandler - Redirecting to tenant dashboard');
        window.location.replace('/tenant');
      } else {
        console.log('useLoginHandler - No expected role, determining from profile...');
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
      console.error('useLoginHandler - Login exception:', err);
      await supabase.auth.signOut({ scope: 'global' });
      throw err;
    } finally {
      setIsSubmitting(false);
    }
  };

  return {
    handleLogin,
    isSubmitting,
  };
};
