
import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams, useLocation } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { toast } from '@/components/ui/use-toast';

export const useResetPassword = () => {
  const [searchParams] = useSearchParams();
  const location = useLocation();
  const navigate = useNavigate();
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [isValidSession, setIsValidSession] = useState(false);
  const [isCheckingSession, setIsCheckingSession] = useState(true);
  const [tokenError, setTokenError] = useState(false);

  useEffect(() => {
    const checkSession = async () => {
      try {
        console.log('🔍 ResetPassword - Component mounted');
        console.log('🔍 ResetPassword - Current URL:', window.location.href);
        
        // First, check if we already have a valid session
        const { data: { session }, error: sessionError } = await supabase.auth.getSession();
        
        if (session && session.user) {
          console.log('✅ ResetPassword - Found active session');
          setIsValidSession(true);
          return;
        }
        
        // Try to extract token from various sources
        let token = null;
        let type = null;
        
        // From URL search params
        token = searchParams.get('token');
        type = searchParams.get('type');
        
        // From hash parameters
        if (!token && window.location.hash) {
          const hashParams = new URLSearchParams(window.location.hash.substring(1));
          token = hashParams.get('access_token') || hashParams.get('token');
          type = hashParams.get('type') || 'recovery';
        }
        
        console.log('🔍 ResetPassword - Token extraction result:', { 
          hasToken: !!token, 
          type, 
          tokenLength: token ? token.length : 0 
        });
        
        if (token && type === 'recovery') {
          console.log('✅ ResetPassword - Found recovery token, attempting verification');
          
          // Handle the special {TOKEN} placeholder case
          if (token === '{TOKEN}') {
            console.log('⚠️ ResetPassword - Token is placeholder');
            setTokenError(true);
            setError('קישור איפוס הסיסמה לא תקין. זה נראה כמו שגיאה בתבנית המייל.');
            return;
          }
          
          try {
            // Try to verify the token with Supabase
            const { data, error } = await supabase.auth.verifyOtp({
              token_hash: token,
              type: 'recovery'
            });
            
            if (error) {
              console.error('❌ ResetPassword - Token verification failed:', error);
              setTokenError(true);
              
              if (error.message.includes('expired') || error.message.includes('invalid')) {
                setError('קישור איפוס הסיסמה פג תוקף או לא תקין. אנא בקש קישור חדש.');
              } else {
                setError('שגיאה בבדיקת קישור איפוס הסיסמה. נסה שוב או בקש קישור חדש.');
              }
              return;
            }
            
            if (data.session) {
              console.log('✅ ResetPassword - Token verified successfully');
              setIsValidSession(true);
              return;
            } else {
              console.log('⚠️ ResetPassword - Token verified but no session created');
              setTokenError(true);
              setError('קישור איפוס הסיסמה לא יצר הפעלה תקינה. נסה שוב או בקש קישור חדש.');
              return;
            }
          } catch (verifyError) {
            console.error('❌ ResetPassword - Token verification exception:', verifyError);
            setTokenError(true);
            setError('שגיאה בבדיקת קישור איפוס הסיסמה. נסה שוב או בקש קישור חדש.');
            return;
          }
        }
        
        // If we get here, no valid token or session was found
        console.error('❌ ResetPassword - No valid token or session found');
        setTokenError(true);
        setError('קישור איפוס הסיסמה לא נמצא או לא תקין. אנא בקש קישור חדש.');
        
      } catch (err) {
        console.error('❌ ResetPassword - Session check error:', err);
        setTokenError(true);
        setError('שגיאה בבדיקת הפעלת איפוס הסיסמה. נסה שוב או בקש קישור חדש.');
      } finally {
        setIsCheckingSession(false);
      }
    };

    checkSession();
  }, [searchParams, location]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (password.length < 6) {
      setError('הסיסמה חייבת להכיל לפחות 6 תווים');
      return;
    }

    if (password !== confirmPassword) {
      setError('הסיסמאות אינן תואמות');
      return;
    }

    if (!isValidSession) {
      setError('קישור איפוס הסיסמה לא תקין או פג תוקף');
      return;
    }

    setLoading(true);

    try {
      const { error } = await supabase.auth.updateUser({
        password: password
      });

      if (error) {
        throw error;
      }

      setSuccess(true);
      toast({
        title: 'הסיסמה שונתה בהצלחה',
        description: 'כעת תוכל להתחבר עם הסיסמה החדשה',
      });

      // Redirect to login after success
      setTimeout(() => {
        navigate('/auth');
      }, 3000);

    } catch (err: any) {
      console.error('❌ ResetPassword - Password reset error:', err);
      setError('שגיאה בשינוי הסיסמה. נסה שוב.');
    } finally {
      setLoading(false);
    }
  };

  const handleRequestNewLink = () => {
    navigate('/forgot-password');
  };

  return {
    password,
    setPassword,
    confirmPassword,
    setConfirmPassword,
    showPassword,
    setShowPassword,
    showConfirmPassword,
    setShowConfirmPassword,
    loading,
    error,
    success,
    isValidSession,
    isCheckingSession,
    tokenError,
    handleSubmit,
    handleRequestNewLink,
    navigate
  };
};
