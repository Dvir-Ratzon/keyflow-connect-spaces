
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
        console.log('🔍 ResetPassword - Location hash:', window.location.hash);
        
        // First, check if we already have a valid session
        const { data: { session }, error: sessionError } = await supabase.auth.getSession();
        
        if (session && session.user && session.user.recovery_sent_at) {
          console.log('✅ ResetPassword - Found active recovery session');
          setIsValidSession(true);
          setIsCheckingSession(false);
          return;
        }
        
        // Try to extract token from hash fragment (this is where Supabase sends it)
        let accessToken = null;
        let refreshToken = null;
        let type = null;
        
        if (window.location.hash) {
          const hashParams = new URLSearchParams(window.location.hash.substring(1));
          accessToken = hashParams.get('access_token');
          refreshToken = hashParams.get('refresh_token');
          type = hashParams.get('type');
          
          console.log('🔍 ResetPassword - Hash params found:', { 
            hasAccessToken: !!accessToken, 
            hasRefreshToken: !!refreshToken,
            type,
            tokenLength: accessToken ? accessToken.length : 0 
          });
        }
        
        // Also check URL search params as fallback
        if (!accessToken) {
          accessToken = searchParams.get('access_token') || searchParams.get('token');
          refreshToken = searchParams.get('refresh_token');
          type = searchParams.get('type') || 'recovery';
          
          console.log('🔍 ResetPassword - Search params fallback:', { 
            hasAccessToken: !!accessToken, 
            hasRefreshToken: !!refreshToken,
            type 
          });
        }
        
        if (accessToken && type === 'recovery') {
          console.log('✅ ResetPassword - Found recovery tokens, attempting to set session');
          
          // Handle the special {TOKEN} placeholder case
          if (accessToken === '{TOKEN}') {
            console.log('⚠️ ResetPassword - Token is placeholder');
            setTokenError(true);
            setError('קישור איפוס הסיסמה לא תקין. זה נראה כמו שגיאה בתבנית המייל.');
            setIsCheckingSession(false);
            return;
          }
          
          try {
            // Set the session using the tokens from the URL
            const { data, error } = await supabase.auth.setSession({
              access_token: accessToken,
              refresh_token: refreshToken || ''
            });
            
            if (error) {
              console.error('❌ ResetPassword - Session setting failed:', error);
              setTokenError(true);
              
              if (error.message.includes('expired') || error.message.includes('invalid')) {
                setError('קישור איפוס הסיסמה פג תוקף או לא תקין. אנא בקש קישור חדש.');
              } else {
                setError('שגיאה בבדיקת קישור איפוס הסיסמה. נסה שוב או בקש קישור חדש.');
              }
              setIsCheckingSession(false);
              return;
            }
            
            if (data.session) {
              console.log('✅ ResetPassword - Session set successfully');
              setIsValidSession(true);
              setIsCheckingSession(false);
              return;
            } else {
              console.log('⚠️ ResetPassword - No session created from tokens');
              setTokenError(true);
              setError('קישור איפוס הסיסמה לא יצר הפעלה תקינה. נסה שוב או בקש קישור חדש.');
              setIsCheckingSession(false);
              return;
            }
          } catch (verifyError) {
            console.error('❌ ResetPassword - Session setting exception:', verifyError);
            setTokenError(true);
            setError('שגיאה בבדיקת קישור איפוס הסיסמה. נסה שוב או בקש קישור חדש.');
            setIsCheckingSession(false);
            return;
          }
        }
        
        // If we get here, no valid token or session was found
        console.error('❌ ResetPassword - No valid token or session found');
        setTokenError(true);
        setError('קישור איפוס הסיסמה לא נמצא או לא תקין. אנא בקש קישור חדש.');
        setIsCheckingSession(false);
        
      } catch (err) {
        console.error('❌ ResetPassword - Session check error:', err);
        setTokenError(true);
        setError('שגיאה בבדיקת הפעלת איפוס הסיסמה. נסה שוב או בקש קישור חדש.');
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
