// ResetPassword.tsx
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

  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [isCheckingToken, setIsCheckingToken] = useState(true);
  const [isPasswordRecovery, setIsPasswordRecovery] = useState(false);
  const [session, setSession] = useState(null);

  useEffect(() => {
    const extractTokens = () => {
      let accessToken = searchParams.get('token') || searchParams.get('access_token');
      let refreshToken = searchParams.get('refresh_token');
      let type = searchParams.get('type');

      if (!accessToken && window.location.hash) {
        const hashParams = new URLSearchParams(window.location.hash.substring(1));
        accessToken = hashParams.get('access_token') || hashParams.get('token');
        refreshToken = hashParams.get('refresh_token');
        type = hashParams.get('type') || 'recovery';
      }

      return { accessToken, refreshToken, type };
    };

    const initializePasswordReset = async () => {
      try {
        setIsCheckingToken(true);
        const { data: { session: currentSession } } = await supabase.auth.getSession();

        if (currentSession?.user) {
          setSession(currentSession);
          setIsPasswordRecovery(true);
          setIsCheckingToken(false);
          return;
        }

        const { accessToken, refreshToken, type } = extractTokens();

        if (accessToken && (type === 'recovery' || !type)) {
          try {
            if (refreshToken) {
              const { data, error } = await supabase.auth.setSession({
                access_token: accessToken,
                refresh_token: refreshToken
              });

              if (error) throw error;
              if (data.session && data.user) {
                setSession(data.session);
                setIsPasswordRecovery(true);
                setIsCheckingToken(false);
                return;
              }
            }

            const { data, error } = await supabase.auth.verifyOtp({
              token_hash: accessToken,
              type: 'recovery'
            });

            if (error) throw error;
            if (data.session && data.user) {
              setSession(data.session);
              setIsPasswordRecovery(true);
              setIsCheckingToken(false);
              return;
            }

          } catch (verifyError) {
            setError('קישור איפוס הסיסמה לא תקין או פג תוקף');
            setIsCheckingToken(false);
            return;
          }
        }

        setError('קישור איפוס הסיסמה לא נמצא או לא תקין');
        setIsCheckingToken(false);

      } catch (err) {
        setError('שגיאה בטעינת דף איפוס הסיסמה');
        setIsCheckingToken(false);
      }
    };

    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === 'PASSWORD_RECOVERY' || (event === 'SIGNED_IN' && session?.user)) {
        setSession(session);
        setIsPasswordRecovery(true);
        setIsCheckingToken(false);
      } else if (event === 'SIGNED_OUT') {
        setSession(null);
        setIsPasswordRecovery(false);
      }
    });

    initializePasswordReset();

    return () => {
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

    try {
      const { error } = await supabase.auth.updateUser({ password });

      if (error) throw error;

      setSuccess(true);
      toast({
        title: 'הסיסמה אופסה בהצלחה!',
        description: 'כעת תוכל להתחבר עם הסיסמה החדשה',
      });

      await supabase.auth.signOut();

      setTimeout(() => {
        navigate('/auth');
      }, 3000);

    } catch (err) {
      setError('שגיאה בשינוי הסיסמה. נסה שוב.');
    } finally {
      setLoading(false);
    }
  };

  const handleBackToLogin = () => navigate('/auth');
  const handleRequestNewLink = () => navigate('/forgot-password');

  if (isCheckingToken) return <ResetPasswordLoading />;
  if (success) return <ResetPasswordSuccess onNavigateToAuth={handleBackToLogin} />;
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

  // ❗ תיקון לדף לבן – ברירת מחדל אם שום תנאי לא מתקיים
  return (
    <ResetPasswordError
      error={error || 'התרחשה שגיאה לא צפויה. נסה שוב מאוחר יותר.'}
      onRequestNewLink={handleRequestNewLink}
      onNavigateToAuth={handleBackToLogin}
    />
  );
};

export default ResetPassword;
