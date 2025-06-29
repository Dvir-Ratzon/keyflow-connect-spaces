
import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { toast } from '@/components/ui/use-toast';

export const useResetPassword = () => {
  const [searchParams] = useSearchParams();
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
        console.log('🔍 ResetPassword - Search params:', window.location.search);
        console.log('🔍 ResetPassword - Hash:', window.location.hash);
        
        // Check if we have a session already
        const { data: { session }, error: sessionError } = await supabase.auth.getSession();
        console.log('🔍 ResetPassword - Current session:', session ? 'exists' : 'none');
        
        if (session && session.user) {
          console.log('✅ ResetPassword - Found existing session');
          setIsValidSession(true);
          setIsCheckingSession(false);
          return;
        }
        
        // Try to get token from URL (both search params and hash)
        let token = searchParams.get('token') || searchParams.get('access_token');
        let refresh_token = searchParams.get('refresh_token');
        
        // If not in search params, try hash
        if (!token && window.location.hash) {
          const hashParams = new URLSearchParams(window.location.hash.substring(1));
          token = hashParams.get('access_token') || hashParams.get('token');
          refresh_token = hashParams.get('refresh_token');
        }
        
        console.log('🔍 ResetPassword - Extracted tokens:', { 
          hasToken: !!token, 
          hasRefreshToken: !!refresh_token,
          tokenLength: token ? token.length : 0 
        });
        
        if (token) {
          console.log('🔄 ResetPassword - Attempting to set session with token');
          
          // Try to set session with the tokens
          const { data, error } = await supabase.auth.setSession({
            access_token: token,
            refresh_token: refresh_token || ''
          });
          
          if (error) {
            console.error('❌ ResetPassword - Session setting failed:', error);
            setTokenError(true);
            setError('קישור איפוס הסיסמה לא תקין או פג תוקף. אנא בקש קישור חדש.');
          } else if (data.session && data.user) {
            console.log('✅ ResetPassword - Session set successfully');
            setIsValidSession(true);
          } else {
            console.log('⚠️ ResetPassword - No session created from token');
            setTokenError(true);
            setError('קישור איפוס הסיסמה לא יצר הפעלה תקינה. נסה שוב או בקש קישור חדש.');
          }
        } else {
          console.error('❌ ResetPassword - No token found in URL');
          setTokenError(true);
          setError('קישור איפוס הסיסמה לא נמצא או לא תקין. אנא בקש קישור חדש.');
        }
        
        setIsCheckingSession(false);
        
      } catch (err) {
        console.error('❌ ResetPassword - Session check error:', err);
        setTokenError(true);
        setError('שגיאה בבדיקת הפעלת איפוס הסיסמה. נסה שוב או בקש קישור חדש.');
        setIsCheckingSession(false);
      }
    };

    checkSession();
  }, [searchParams]);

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
