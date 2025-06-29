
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
        console.log('🔍 ResetPassword - Location search:', location.search);
        console.log('🔍 ResetPassword - Location hash:', location.hash);
        
        // First, check if we already have a valid session
        const { data: { session }, error: sessionError } = await supabase.auth.getSession();
        
        if (session && session.user) {
          console.log('✅ ResetPassword - Found existing session:', session.user.recovery_sent_at ? 'recovery' : 'regular');
          // Check if this is a recovery session
          if (session.user.recovery_sent_at || session.user.user_metadata?.password_recovery) {
            setIsValidSession(true);
            setIsCheckingSession(false);
            return;
          }
        }
        
        // Extract tokens from multiple sources
        let accessToken = null;
        let refreshToken = null;
        let type = null;
        
        // Try to extract from search params first (standard format)
        accessToken = searchParams.get('token') || searchParams.get('access_token');
        refreshToken = searchParams.get('refresh_token');
        type = searchParams.get('type');
        
        console.log('🔍 ResetPassword - Search params:', { 
          hasToken: !!accessToken, 
          hasRefreshToken: !!refreshToken,
          type,
          tokenLength: accessToken ? accessToken.length : 0 
        });
        
        // If not found in search params, try hash fragment (Supabase often uses this)
        if (!accessToken && window.location.hash) {
          console.log('🔍 ResetPassword - Checking hash fragment');
          const hashParams = new URLSearchParams(window.location.hash.substring(1));
          accessToken = hashParams.get('access_token') || hashParams.get('token');
          refreshToken = hashParams.get('refresh_token');
          type = hashParams.get('type') || 'recovery';
          
          console.log('🔍 ResetPassword - Hash params:', { 
            hasAccessToken: !!accessToken, 
            hasRefreshToken: !!refreshToken,
            type,
            hashContent: window.location.hash.substring(1)
          });
        }
        
        // If still no token, try to parse the hash as a different format
        if (!accessToken && window.location.hash) {
          console.log('🔍 ResetPassword - Trying alternative hash parsing');
          const hashContent = window.location.hash.substring(1);
          
          // Sometimes the hash contains key=value pairs separated by &
          const hashPairs = hashContent.split('&');
          for (const pair of hashPairs) {
            const [key, value] = pair.split('=');
            if (key === 'access_token' || key === 'token') {
              accessToken = decodeURIComponent(value);
            } else if (key === 'refresh_token') {
              refreshToken = decodeURIComponent(value);
            } else if (key === 'type') {
              type = decodeURIComponent(value);
            }
          }
          
          console.log('🔍 ResetPassword - Alternative parsing result:', { 
            hasAccessToken: !!accessToken, 
            hasRefreshToken: !!refreshToken,
            type 
          });
        }
        
        if (accessToken && (type === 'recovery' || !type)) {
          console.log('✅ ResetPassword - Found recovery token, attempting to set session');
          
          // Handle the special {TOKEN} placeholder case
          if (accessToken === '{TOKEN}') {
            console.log('⚠️ ResetPassword - Token is placeholder');
            setTokenError(true);
            setError('קישור איפוס הסיסמה לא תקין. זה נראה כמו שגיאה בתבנית המייל.');
            setIsCheckingSession(false);
            return;
          }
          
          try {
            // Try to set the session directly with the tokens
            if (refreshToken) {
              console.log('🔄 ResetPassword - Setting session with access and refresh tokens');
              const { data, error } = await supabase.auth.setSession({
                access_token: accessToken,
                refresh_token: refreshToken
              });
              
              if (error) {
                console.error('❌ ResetPassword - Session setting failed:', error);
                throw error;
              }
              
              if (data.session && data.user) {
                console.log('✅ ResetPassword - Session set successfully');
                setIsValidSession(true);
                setIsCheckingSession(false);
                return;
              }
            }
            
            // Fallback: try verifyOtp with token_hash
            console.log('🔄 ResetPassword - Trying verifyOtp as fallback');
            const { data, error } = await supabase.auth.verifyOtp({
              token_hash: accessToken,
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
              setIsCheckingSession(false);
              return;
            }
            
            if (data.session && data.user) {
              console.log('✅ ResetPassword - Token verified successfully via verifyOtp');
              setIsValidSession(true);
              setIsCheckingSession(false);
              return;
            } else {
              console.log('⚠️ ResetPassword - Token verified but no session created');
              setTokenError(true);
              setError('קישור איפוס הסיסמה לא יצר הפעלה תקינה. נסה שוב או בקש קישור חדש.');
              setIsCheckingSession(false);
              return;
            }
          } catch (verifyError) {
            console.error('❌ ResetPassword - Token verification exception:', verifyError);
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
