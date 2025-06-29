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
        
        // Extract tokens from URL parameters
        let accessToken = null;
        let refreshToken = null;
        let type = null;
        
        // Check search params first
        accessToken = searchParams.get('access_token') || searchParams.get('token') || searchParams.get('token_hash');
        refreshToken = searchParams.get('refresh_token');
        type = searchParams.get('type') || 'recovery';
        
        console.log('🔍 ResetPassword - Search params:', { 
          hasAccessToken: !!accessToken, 
          hasRefreshToken: !!refreshToken,
          type,
          tokenLength: accessToken ? accessToken.length : 0 
        });
        
        // If not found in search params, try hash fragment
        if (!accessToken && window.location.hash) {
          console.log('🔍 ResetPassword - Checking hash fragment');
          
          const hashContent = window.location.hash.substring(1);
          const hashParams = new URLSearchParams(hashContent);
          accessToken = hashParams.get('access_token') || hashParams.get('token') || hashParams.get('token_hash');
          refreshToken = hashParams.get('refresh_token');
          type = hashParams.get('type') || 'recovery';
          
          console.log('🔍 ResetPassword - Hash params:', { 
            hasAccessToken: !!accessToken, 
            hasRefreshToken: !!refreshToken,
            type,
            hashContent: hashContent
          });
        }
        
        if (accessToken && type === 'recovery') {
          console.log('✅ ResetPassword - Found recovery token, attempting to verify');
          
          // Handle the special {TOKEN} placeholder case
          if (accessToken === '{TOKEN}') {
            console.log('⚠️ ResetPassword - Token is placeholder');
            setTokenError(true);
            setError('קישור איפוס הסיסמה לא תקין. זה נראה כמו שגיאה בתבנית המייל.');
            setIsCheckingSession(false);
            return;
          }
          
          try {
            // Try to verify the token with Supabase
            const { data, error } = await supabase.auth.verifyOtp({
              token_hash: accessToken,
              type: 'recovery'
            });
            
            if (error) {
              console.error('❌ ResetPassword - Token verification failed:', error);
              // Try alternative approach with exchangeCodeForSession if available
              if (error.message.includes('invalid') || error.message.includes('expired')) {
                setTokenError(true);
                setError('קישור איפוס הסיסמה פג תוקף או לא תקין. אנא בקש קישור חדש.');
              } else {
                setTokenError(true);
                setError('שגיאה בבדיקת קישור איפוס הסיסמה. נסה שוב או בקש קישור חדש.');
              }
              setIsCheckingSession(false);
              return;
            }
            
            if (data.session && data.user) {
              console.log('✅ ResetPassword - Token verified successfully');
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
