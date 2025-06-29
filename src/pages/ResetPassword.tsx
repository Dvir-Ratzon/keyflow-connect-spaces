
import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { toast } from '@/components/ui/use-toast';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Eye, EyeOff, KeyRound, AlertTriangle } from 'lucide-react';
import { ResetPasswordLoading } from '@/components/reset-password/ResetPasswordLoading';
import { ResetPasswordSuccess } from '@/components/reset-password/ResetPasswordSuccess';
import { ResetPasswordError } from '@/components/reset-password/ResetPasswordError';

const ResetPassword = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  
  // Form state
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  
  // Component state
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [isCheckingToken, setIsCheckingToken] = useState(true);
  const [isPasswordRecovery, setIsPasswordRecovery] = useState(false);
  const [session, setSession] = useState(null);

  useEffect(() => {
    console.log('🔍 ResetPassword - Component mounted');
    console.log('🔍 ResetPassword - Current URL:', window.location.href);
    console.log('🔍 ResetPassword - Search params:', Object.fromEntries(searchParams.entries()));
    console.log('🔍 ResetPassword - Hash:', window.location.hash);

    const extractTokens = () => {
      let accessToken = null;
      let refreshToken = null;
      let type = null;
      
      // First try search params
      accessToken = searchParams.get('token') || searchParams.get('access_token');
      refreshToken = searchParams.get('refresh_token');
      type = searchParams.get('type');
      
      // If not found, try hash fragment
      if (!accessToken && window.location.hash) {
        const hashParams = new URLSearchParams(window.location.hash.substring(1));
        accessToken = hashParams.get('access_token') || hashParams.get('token');
        refreshToken = hashParams.get('refresh_token');
        type = hashParams.get('type') || 'recovery';
      }
      
      console.log('🔍 ResetPassword - Extracted tokens:', { 
        hasToken: !!accessToken, 
        hasRefreshToken: !!refreshToken,
        type 
      });
      
      return { accessToken, refreshToken, type };
    };

    const initializePasswordReset = async () => {
      try {
        setIsCheckingToken(true);
        
        // First check if we already have a valid session
        const { data: { session: currentSession } } = await supabase.auth.getSession();
        console.log('🔍 ResetPassword - Current session:', {
          hasSession: !!currentSession,
          userId: currentSession?.user?.id,
          userMetadata: currentSession?.user?.user_metadata
        });

        // If we have a session, check if it's a recovery session
        if (currentSession?.user) {
          console.log('✅ ResetPassword - Found existing session');
          setSession(currentSession);
          setIsPasswordRecovery(true);
          setIsCheckingToken(false);
          return;
        }

        // Extract tokens from URL
        const { accessToken, refreshToken, type } = extractTokens();
        
        if (accessToken && (type === 'recovery' || !type)) {
          console.log('🔄 ResetPassword - Attempting to set session with tokens');
          
          try {
            // Try to set session with tokens if we have both
            if (refreshToken) {
              const { data, error } = await supabase.auth.setSession({
                access_token: accessToken,
                refresh_token: refreshToken
              });
              
              if (error) throw error;
              
              if (data.session && data.user) {
                console.log('✅ ResetPassword - Session set successfully');
                setSession(data.session);
                setIsPasswordRecovery(true);
                setIsCheckingToken(false);
                return;
              }
            }
            
            // Fallback: try verifyOtp
            console.log('🔄 ResetPassword - Trying verifyOtp as fallback');
            const { data, error } = await supabase.auth.verifyOtp({
              token_hash: accessToken,
              type: 'recovery'
            });
            
            if (error) {
              console.error('❌ ResetPassword - Token verification failed:', error);
              throw error;
            }
            
            if (data.session && data.user) {
              console.log('✅ ResetPassword - Token verified successfully');
              setSession(data.session);
              setIsPasswordRecovery(true);
              setIsCheckingToken(false);
              return;
            }
          } catch (verifyError) {
            console.error('❌ ResetPassword - Verification error:', verifyError);
            setError('קישור איפוס הסיסמה לא תקין או פג תוקף');
            setIsCheckingToken(false);
            return;
          }
        }

        // If no valid token or session found
        console.log('⚠️ ResetPassword - No valid recovery context found');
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
      console.log('🔍 ResetPassword - Auth state change:', event, {
        hasSession: !!session,
        userId: session?.user?.id
      });
      
      if (event === 'PASSWORD_RECOVERY' || (event === 'SIGNED_IN' && session?.user)) {
        console.log('✅ ResetPassword - Password recovery detected via auth change');
        setSession(session);
        setIsPasswordRecovery(true);
        setIsCheckingToken(false);
      } else if (event === 'SIGNED_OUT') {
        console.log('🚪 ResetPassword - User signed out');
        setSession(null);
        setIsPasswordRecovery(false);
      }
    });

    // Initialize the recovery flow
    initializePasswordReset();

    return () => {
      console.log('🧹 ResetPassword - Cleaning up auth listener');
      subscription.unsubscribe();
    };
  }, [searchParams]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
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
    console.log('🔄 ResetPassword - Starting password update...');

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

      // Sign out after successful password reset
      await supabase.auth.signOut();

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

  const handleBackToLogin = () => {
    navigate('/auth');
  };

  const handleRequestNewLink = () => {
    navigate('/forgot-password');
  };

  console.log('🔍 ResetPassword - Current state:', {
    isCheckingToken,
    isPasswordRecovery,
    hasSession: !!session,
    success,
    error
  });

  // Loading state - always show loading while checking
  if (isCheckingToken) {
    return <ResetPasswordLoading />;
  }

  // Success state - show after successful password reset
  if (success) {
    return <ResetPasswordSuccess onNavigateToAuth={handleBackToLogin} />;
  }

  // Valid recovery session - show password reset form
  if (isPasswordRecovery && session) {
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
            <p className="text-sm text-gray-500 mt-1">
              בחר סיסמה חזקה ובטוחה
            </p>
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
                  <Label htmlFor="password" className="text-right block text-sm font-medium text-gray-700">
                    סיסמה חדשה
                  </Label>
                  <div className="relative">
                    <Input
                      id="password"
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                      minLength={6}
                      className="text-right h-12 border-gray-200 focus:border-blue-500 focus:ring-blue-500 pl-10 placeholder:text-right"
                      placeholder="הקלד סיסמה חדשה (לפחות 6 תווים)..."
                      disabled={loading}
                      dir="rtl"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                    >
                      {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                    </button>
                  </div>
                </div>

                <Button
                  type="submit"
                  className="w-full h-12 bg-blue-500 hover:bg-blue-600 text-white font-medium rounded-lg"
                  disabled={loading}
                >
                  {loading ? 'מאפס סיסמה...' : 'איפוס סיסמה'}
                </Button>

                <div className="text-center space-y-2">
                  <button
                    type="button"
                    onClick={handleBackToLogin}
                    className="text-sm text-blue-600 hover:text-blue-500 underline"
                  >
                    חזור לדף הכניסה
                  </button>
                  
                  <div className="text-xs text-gray-500">
                    יש בעיה? <button
                      type="button"
                      onClick={handleRequestNewLink}
                      className="text-blue-600 hover:text-blue-500 underline"
                    >
                      בקש קישור חדש
                    </button>
                  </div>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  // Error state - show error message instead of blank page
  return (
    <ResetPasswordError 
      error={error || 'הקישור אינו תקף או שפג תוקפו'}
      onRequestNewLink={handleRequestNewLink}
      onNavigateToAuth={handleBackToLogin}
    />
  );
};

export default ResetPassword;
