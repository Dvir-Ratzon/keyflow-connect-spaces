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
        console.log('🔍 ResetPassword - Full hash content:', window.location.hash);
        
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
          
          // Handle different hash formats
          let hashContent = window.location.hash.substring(1);
          
          // If hash is just empty or single character, try to get from URL directly
          if (hashContent.length <= 1) {
            console.log('⚠️ ResetPassword - Hash is empty or too short, checking URL for tokens');
            
            // Try to extract from the full URL
            const urlParams = new URLSearchParams(window.location.search);
            accessToken = urlParams.get('access_token') || urlParams.get('token');
            refreshToken = urlParams.get('refresh_token');
            type = urlParams.get('type') || 'recovery';
            
            console.log('🔍 ResetPassword - URL params:', { 
              hasAccessToken: !!accessToken, 
              hasRefreshToken: !!refreshToken,
              type
            });
          } else {
            // Parse hash content
            const hashParams = new URLSearchParams(hashContent);
            accessToken = hashParams.get('access_token') || hashParams.get('token');
            refreshToken = hashParams.get('refresh_token');
            type = hashParams.get('type') || 'recovery';
            
            console.log('🔍 ResetPassword - Hash params:', { 
              hasAccessToken: !!accessToken, 
              hasRefreshToken: !!refreshToken,
              type,
              hashContent: hashContent
            });
          }
        }
        
        // If still no token, try to get from URL fragments
        if (!accessToken) {
          console.log('🔍 ResetPassword - No token found in params, checking URL fragments');
          
          // Sometimes Supabase sends tokens as URL fragments
          const urlFragments = window.location.href.split('#');
          if (urlFragments.length > 1) {
            const fragment = urlFragments[1];
            console.log('🔍 ResetPassword - URL fragment:', fragment);
            
            // Try to parse as JSON first
            try {
              const fragmentData = JSON.parse(decodeURIComponent(fragment));
              accessToken = fragmentData.access_token || fragmentData.token;
              refreshToken = fragmentData.refresh_token;
              type = fragmentData.type || 'recovery';
              console.log('🔍 ResetPassword - Parsed fragment as JSON:', { hasAccessToken: !!accessToken });
            } catch (e) {
              // If not JSON, try as URL params
              const fragmentParams = new URLSearchParams(fragment);
              accessToken = fragmentParams.get('access_token') || fragmentParams.get('token');
              refreshToken = fragmentParams.get('refresh_token');
              type = fragmentParams.get('type') || 'recovery';
              console.log('🔍 ResetPassword - Parsed fragment as URL params:', { hasAccessToken: !!accessToken });
            }
          }
        }
        
        // Additional check for Supabase auth callback format
        if (!accessToken) {
          console.log('🔍 ResetPassword - Checking for Supabase auth callback format');
          
          // Sometimes Supabase sends tokens in a different format
          const url = new URL(window.location.href);
          const allParams = new URLSearchParams(url.search);
          
          // Check for various token parameter names
          const possibleTokenParams = [
            'access_token', 'token', 'auth_token', 'reset_token', 
            'password_reset_token', 'recovery_token'
          ];
          
          for (const param of possibleTokenParams) {
            const token = allParams.get(param);
            if (token) {
              accessToken = token;
              type = 'recovery';
              console.log(`🔍 ResetPassword - Found token in parameter: ${param}`);
              break;
            }
          }
        }
        
        // Check for tokens in the URL path itself
        if (!accessToken) {
          console.log('🔍 ResetPassword - Checking URL path for tokens');
          
          // Sometimes tokens are embedded in the URL path
          const pathSegments = window.location.pathname.split('/');
          for (const segment of pathSegments) {
            // Look for segments that look like tokens (long alphanumeric strings)
            if (segment.length > 20 && /^[a-zA-Z0-9_-]+$/.test(segment)) {
              accessToken = segment;
              type = 'recovery';
              console.log('🔍 ResetPassword - Found potential token in URL path');
              break;
            }
          }
        }
        
        if (accessToken && (type === 'recovery' || !type)) {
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
            // For direct verification links from email, use verifyOtp with token_hash
            console.log('🔄 ResetPassword - Using verifyOtp for token verification');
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
        console.log('🔍 ResetPassword - Debug info:', {
          url: window.location.href,
          search: location.search,
          hash: location.hash,
          searchParams: Object.fromEntries(searchParams.entries())
        });
        
        // Check if this is a completely empty reset password URL
        if (window.location.pathname === '/reset-password' && 
            !location.search && 
            (!location.hash || location.hash === '#')) {
          console.log('⚠️ ResetPassword - Empty reset password URL detected');
          setTokenError(true);
          setError('קישור איפוס הסיסמה ריק. אנא בדוק שהקישור שלם ולא נחתך. אם הבעיה נמשכת, בקש קישור חדש.');
          setIsCheckingSession(false);
          return;
        }
        
        // Check if this might be a different URL format
        if (window.location.pathname !== '/reset-password') {
          console.log('⚠️ ResetPassword - Unexpected pathname:', window.location.pathname);
          setTokenError(true);
          setError('הקישור מגיע לכתובת לא נכונה. אנא בדוק שהקישור תקין או בקש קישור חדש.');
          setIsCheckingSession(false);
          return;
        }
        
        // Check if we have any URL parameters at all
        const hasAnyParams = location.search || (location.hash && location.hash !== '#');
        if (!hasAnyParams) {
          console.log('⚠️ ResetPassword - No URL parameters found');
          setTokenError(true);
          setError('הקישור לא מכיל פרמטרים נדרשים. ייתכן שהקישור נחתך או פג תוקף. אנא בקש קישור חדש.');
          setIsCheckingSession(false);
          return;
        }
        
        // Check if the hash is just empty or contains only whitespace
        if (location.hash && location.hash.trim() === '#') {
          console.log('⚠️ ResetPassword - Hash is empty or contains only whitespace');
          setTokenError(true);
          setError('הקישור מכיל חלק ריק. ייתכן שהמייל נחתך או שהקישור פג תוקף. אנא בקש קישור חדש.');
          setIsCheckingSession(false);
          return;
        }
        
        // Final attempt - try to extract any token-like string from the entire URL
        if (!accessToken) {
          console.log('🔍 ResetPassword - Final attempt - searching entire URL for tokens');
          
          const fullUrl = window.location.href;
          // Look for patterns that might be tokens (long alphanumeric strings)
          const tokenPattern = /[a-zA-Z0-9_-]{20,}/g;
          const matches = fullUrl.match(tokenPattern);
          
          if (matches && matches.length > 0) {
            // Filter out common URL parts that aren't tokens
            const filteredMatches = matches.filter(match => 
              !['reset-password', 'keyflow-connect-spaces', 'lovable', 'app'].includes(match)
            );
            
            if (filteredMatches.length > 0) {
              accessToken = filteredMatches[0];
              type = 'recovery';
              console.log('🔍 ResetPassword - Found potential token in URL:', accessToken);
            }
          }
        }
        
        // Check if we're dealing with a malformed URL
        if (!accessToken) {
          console.log('🔍 ResetPassword - Checking for malformed URL patterns');
          
          // Sometimes the URL might be malformed due to email client issues
          const urlString = window.location.href;
          
          // Check for common malformed patterns
          if (urlString.includes('reset-password#') && urlString.split('#')[1]?.length < 10) {
            console.log('⚠️ ResetPassword - Detected malformed URL with empty hash');
            setTokenError(true);
            setError('הקישור נראה לא תקין. ייתכן שהמייל נחתך או שהקישור פג תוקף. אנא בקש קישור חדש.');
            setIsCheckingSession(false);
            return;
          }
          
          // Check if this might be a redirect from Supabase auth
          if (urlString.includes('auth/v1/verify') || urlString.includes('auth/callback')) {
            console.log('⚠️ ResetPassword - Detected Supabase auth redirect URL');
            setTokenError(true);
            setError('הקישור מגיע מפורמט לא מוכר. אנא נסה שוב או בקש קישור חדש.');
            setIsCheckingSession(false);
            return;
          }
        }
        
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
