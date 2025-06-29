
import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { toast } from '@/components/ui/use-toast';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Eye, EyeOff, KeyRound } from 'lucide-react';
import { ResetPasswordLoading } from '@/components/reset-password/ResetPasswordLoading';
import { ResetPasswordSuccess } from '@/components/reset-password/ResetPasswordSuccess';
import { ResetPasswordError } from '@/components/reset-password/ResetPasswordError';

const ResetPassword = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  // State variables
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [isCheckingToken, setIsCheckingToken] = useState(true);
  const [isPasswordRecovery, setIsPasswordRecovery] = useState(false);
  const [session, setSession] = useState(null);

  // Debug logging
  console.log('🔍 ResetPassword - Component rendered');
  console.log('🔍 ResetPassword - Current URL:', window.location.href);
  console.log('🔍 ResetPassword - Search params:', Object.fromEntries(searchParams.entries()));
  console.log('🔍 ResetPassword - Hash:', window.location.hash);
  console.log('🔍 ResetPassword - State:', { 
    isCheckingToken, 
    isPasswordRecovery, 
    hasSession: !!session,
    success,
    error: !!error 
  });

  useEffect(() => {
    const extractTokensFromUrl = () => {
      console.log('🔍 ResetPassword - Extracting tokens from URL');
      
      // Try search params first
      let accessToken = searchParams.get('token') || searchParams.get('access_token');
      let refreshToken = searchParams.get('refresh_token');
      let type = searchParams.get('type');
      
      console.log('🔍 ResetPassword - Search params tokens:', { 
        hasAccessToken: !!accessToken, 
        hasRefreshToken: !!refreshToken, 
        type 
      });

      // If not found in search params, try hash
      if (!accessToken && window.location.hash) {
        const hashParams = new URLSearchParams(window.location.hash.substring(1));
        accessToken = hashParams.get('access_token') || hashParams.get('token');
        refreshToken = hashParams.get('refresh_token');
        type = hashParams.get('type') || 'recovery';
        
        console.log('🔍 ResetPassword - Hash params tokens:', { 
          hasAccessToken: !!accessToken, 
          hasRefreshToken: !!refreshToken, 
          type 
        });
      }

      return { accessToken, refreshToken, type };
    };

    const initializePasswordReset = async () => {
      console.log('🔍 ResetPassword - Starting initialization');
      
      try {
        setIsCheckingToken(true);

        // Check for existing session first
        const { data: { session: currentSession }, error: sessionError } = await supabase.auth.getSession();
        console.log('🔍 ResetPassword - Current session check:', { 
          hasSession: !!currentSession, 
          sessionError: !!sessionError 
        });

        if (currentSession?.user) {
          console.log('✅ ResetPassword - Found existing session');
          setSession(currentSession);
          setIsPasswordRecovery(true);
          setIsCheckingToken(false);
          return;
        }

        // Extract tokens from URL
        const { accessToken, refreshToken, type } = extractTokensFromUrl();

        if (accessToken && (type === 'recovery' || !type)) {
          console.log('🔄 ResetPassword - Processing recovery token');
          
          try {
            // First try to set session if we have both tokens
            if (refreshToken) {
              console.log('🔄 ResetPassword - Setting session with tokens');
              const { data, error } = await supabase.auth.setSession({
                access_token: accessToken,
                refresh_token: refreshToken
              });

              if (!error && data.session && data.user) {
                console.log('✅ ResetPassword - Session set successfully');
                setSession(data.session);
                setIsPasswordRecovery(true);
                setIsCheckingToken(false);
                return;
              }
            }

            // Fallback: try verifyOtp
            console.log('🔄 ResetPassword - Verifying OTP token');
            const { data, error } = await supabase.auth.verifyOtp({
              token_hash: accessToken,
              type: 'recovery'
            });

            if (error) {
              console.error('❌ ResetPassword - Token verification failed:', error);
              setError('קישור איפוס הסיסמה פג תוקף או לא תקין');
              setIsCheckingToken(false);
              return;
            }

            if (data.session && data.user) {
              console.log('✅ ResetPassword - Token verified successfully');
              setSession(data.session);
              setIsPasswordRecovery(true);
              setIsCheckingToken(false);
              return;
            }

          } catch (verifyError) {
            console.error('❌ ResetPassword - Token processing error:', verifyError);
            setError('שגיאה בעיבוד קישור איפוס הסיסמה');
            setIsCheckingToken(false);
            return;
          }
        }

        // No valid token found
        console.error('❌ ResetPassword - No valid token found');
        setError('קישור איפוס הסיסמה לא נמצא או לא תקין');
        setIsCheckingToken(false);

      } catch (err) {
        console.error('❌ ResetPassword - Initialization error:', err);
        setError('שגיאה בטעינת דף איפוס הסיסמה');
        setIsCheckingToken(false);
      }
    };

    // Set up auth state change listener
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      console.log('🔍 ResetPassword - Auth state change:', { event, hasSession: !!session });
      
      if (event === 'PASSWORD_RECOVERY' || (event === 'SIGNED_IN' && session?.user)) {
        setSession(session);
        setIsPasswordRecovery(true);
        setIsCheckingToken(false);
      } else if (event === 'SIGNED_OUT') {
        setSession(null);
        setIsPasswordRecovery(false);
      }
    });

    // Initialize
    initializePasswordReset();

    return () => {
      subscription.unsubscribe();
    };
  }, [searchParams]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    console.log('🔄 ResetPassword - Form submitted');
    
    setError('');

    if (password.length < 6) {
      setError('הסיסמה חייבת להכיל לפחות 6 תווים');
      return;
    }

    if (!session) {
      setError('הקישור אינו תקף או שפג תוקפו');
      return;
    }

    setLoading(true);

    try {
      const { error } = await supabase.auth.updateUser({ 
        password: password 
      });

      if (error) {
        console.error('❌ ResetPassword - Password update error:', error);
        throw error;
      }

      console.log('✅ ResetPassword - Password updated successfully');
      setSuccess(true);
      
      toast({
        title: 'הסיסמה אופסה בהצלחה!',
        description: 'כעת תוכל להתחבר עם הסיסמה החדשה',
      });

      // Sign out and redirect
      await supabase.auth.signOut();
      setTimeout(() => {
        navigate('/auth');
      }, 3000);

    } catch (err) {
      console.error('❌ ResetPassword - Submit error:', err);
      setError('שגיאה בשינוי הסיסמה. נסה שוב.');
    } finally {
      setLoading(false);
    }
  };

  const handleBackToLogin = () => {
    console.log('🔄 ResetPassword - Navigating back to login');
    navigate('/auth');
  };

  const handleRequestNewLink = () => {
    console.log('🔄 ResetPassword - Navigating to forgot password');
    navigate('/forgot-password');
  };

  // Always ensure we return something - never return null or undefined
  console.log('🔍 ResetPassword - Rendering with conditions:', {
    isCheckingToken,
    success,
    isPasswordRecovery,
    hasSession: !!session,
    hasError: !!error
  });

  // Loading state
  if (isCheckingToken) {
    console.log('🔍 ResetPassword - Rendering loading state');
    return <ResetPasswordLoading />;
  }

  // Success state
  if (success) {
    console.log('🔍 ResetPassword - Rendering success state');
    return <ResetPasswordSuccess onNavigateToAuth={handleBackToLogin} />;
  }

  // Password recovery form (valid session)
  if (isPasswordRecovery && session) {
    console.log('🔍 ResetPassword - Rendering password reset form');
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center p-4" dir="rtl">
        <div className="w-full max-w-md">
          <div className="text-center mb-8">
            <div className="flex items-center justify-center mb-6">
              <div className="bg-blue-500 p-4 rounded-2xl shadow-lg">
                <KeyRound className="h-10 w-10 text-white" />
              </div>
            </div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">איפוס סיסמה</h1>
            <p className="text-gray-600">הזן סיסמה חדשה</p>
          </div>

          <Card className="shadow-xl border-0 bg-white">
            <CardContent className="p-8">
              {error && (
                <Alert variant="destructive" className="mb-6 text-right">
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}
              
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="space-y-2">
                  <Label htmlFor="password">סיסמה חדשה</Label>
                  <div className="relative">
                    <Input
                      id="password"
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                      minLength={6}
                      placeholder="הקלד סיסמה חדשה"
                      disabled={loading}
                      className="text-right"
                      dir="rtl"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"
                    >
                      {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                    </button>
                  </div>
                </div>
                
                <Button type="submit" className="w-full" disabled={loading}>
                  {loading ? 'מאפס סיסמה...' : 'איפוס סיסמה'}
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  // Error state - always show error component as fallback
  console.log('🔍 ResetPassword - Rendering error state');
  return (
    <ResetPasswordError
      error={error || 'קישור איפוס הסיסמה לא תקין או פג תוקף'}
      onRequestNewLink={handleRequestNewLink}
      onNavigateToAuth={handleBackToLogin}
    />
  );
};

export default ResetPassword;
