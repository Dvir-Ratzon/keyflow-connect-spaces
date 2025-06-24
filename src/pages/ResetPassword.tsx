
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { toast } from 'sonner';
import { Eye, EyeOff, Lock } from 'lucide-react';

const ResetPassword = () => {
  console.log('🔑 ResetPassword component rendering');
  console.log('Current URL:', window.location.href);

  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [isValidSession, setIsValidSession] = useState(false);
  const [isCheckingSession, setIsCheckingSession] = useState(true);
  const navigate = useNavigate(); useEffect(() => {
    const handlePasswordReset = async () => {
      try {
        console.log('🔍 Checking URL for reset tokens...');
        console.log('Current URL:', window.location.href);
        console.log('Hash:', window.location.hash);
        console.log('Search:', window.location.search);
        console.log('localStorage flags:', {
          password_recovery: localStorage.getItem('keyflow_password_recovery'),
          demo_mode: localStorage.getItem('keyflow_demo_mode')
        });

        // Check for demo mode first
        const isDemoMode = localStorage.getItem('keyflow_demo_mode') === 'true';
        if (isDemoMode) {
          console.log('🧪 Demo mode detected - allowing password reset without real tokens');
          localStorage.removeItem('keyflow_demo_mode'); // Clean up demo flag
          setIsValidSession(true);
          toast.success('מצב בדיקה - תוכל לעדכן את הסיסמה');
          setIsCheckingSession(false);
          return;
        }

        // Extract tokens from URL hash first (standard Supabase flow)
        const hashParams = new URLSearchParams(window.location.hash.substring(1));
        let access_token = hashParams.get("access_token");
        let refresh_token = hashParams.get("refresh_token");
        let type = hashParams.get("type");

        // If not found in hash, check query parameters (backup)
        if (!access_token || !refresh_token) {
          const searchParams = new URLSearchParams(window.location.search);
          access_token = searchParams.get("access_token");
          refresh_token = searchParams.get("refresh_token");
          type = searchParams.get("type");
        }

        console.log('Extracted tokens:', {
          access_token: !!access_token,
          refresh_token: !!refresh_token,
          type
        });

        if (access_token && refresh_token) {
          console.log('Tokens found, attempting to set session...');

          // Set session with the tokens
          const { data, error } = await supabase.auth.setSession({
            access_token,
            refresh_token
          });

          if (error) {
            console.error('Error setting session with tokens:', error);
            toast.error('הקישור לא תקין או פג תוקף');
            navigate('/auth');
            return;
          }

          if (data.session) {
            console.log('Session established successfully');
            setIsValidSession(true);
            toast.success('אומת בהצלחה! כעת תוכל לעדכן את הסיסמה');

            // Clean URL from tokens for security
            window.history.replaceState({}, document.title, '/reset-password');
          } else {
            console.error('No session returned from token setting');
            toast.error('הקישור לא תקין או פג תוקף');
            navigate('/auth');
          }
        } else {
          console.error('Missing tokens in URL');
          toast.error('הקישור לא תקין או פג תוקף');
          navigate('/auth');
        }
      } catch (err) {
        console.error('Unexpected error in password reset:', err);
        toast.error('שגיאה בלתי צפויה');
        navigate('/auth');
      } finally {
        setIsCheckingSession(false);
      }
    };

    handlePasswordReset();
  }, [navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!newPassword.trim()) {
      setError('אנא הזן סיסמה חדשה');
      return;
    }

    if (newPassword.length < 6) {
      setError('הסיסמה חייבת להכיל לפחות 6 תווים');
      return;
    }

    if (newPassword !== confirmPassword) {
      setError('הסיסמאות אינן תואמות');
      return;
    }

    setIsLoading(true);

    try {
      console.log('Attempting to update password...');
      const { error } = await supabase.auth.updateUser({
        password: newPassword
      });

      if (error) {
        console.error('Password update error:', error);
        setError('שגיאה בעדכון הסיסמה. אנא נסה שוב.');
      } else {
        console.log('✅ Password updated successfully');
        toast.success('הסיסמה עודכנה בהצלחה!');

        // Clear password recovery flags
        localStorage.removeItem('keyflow_password_recovery');

        // Sign out after successful password update to force fresh login
        await supabase.auth.signOut();
        navigate('/auth');
      }
    } catch (err) {
      console.error('Unexpected error:', err);
      setError('שגיאה בלתי צפויה. אנא נסה שוב.');
    } finally {
      setIsLoading(false);
    }
  };

  if (isCheckingSession) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center p-4" dir="rtl">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600 mx-auto mb-4"></div>
          <p className="text-gray-600">מאמת קישור איפוס סיסמה...</p>
        </div>
      </div>
    );
  }

  if (!isValidSession) {
    return null; // Will redirect to /auth
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center p-4" dir="rtl">
      <div className="w-full max-w-md">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center mb-6">
            <div className="bg-green-500 p-4 rounded-2xl shadow-lg">
              <Lock className="h-10 w-10 text-white" />
            </div>
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">איפוס סיסמה</h1>
          <p className="text-gray-600">הזן סיסמה חדשה לחשבון שלך</p>
        </div>

        <Card className="shadow-xl border-0 bg-white">
          <CardContent className="p-8">
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="newPassword" className="text-right block text-sm font-medium text-gray-700">
                    סיסמה חדשה
                  </Label>
                  <div className="relative">
                    <Input
                      id="newPassword"
                      type={showPassword ? 'text' : 'password'}
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      required
                      className="text-right h-12 border-gray-200 focus:border-green-500 focus:ring-green-500 pl-10"
                      placeholder="הזן סיסמה חדשה..."
                      disabled={isLoading}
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

                <div className="space-y-2">
                  <Label htmlFor="confirmPassword" className="text-right block text-sm font-medium text-gray-700">
                    אימות סיסמה
                  </Label>
                  <div className="relative">
                    <Input
                      id="confirmPassword"
                      type={showConfirmPassword ? 'text' : 'password'}
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      required
                      className="text-right h-12 border-gray-200 focus:border-green-500 focus:ring-green-500 pl-10"
                      placeholder="הזן שוב את הסיסמה החדשה..."
                      disabled={isLoading}
                      dir="rtl"
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                    >
                      {showConfirmPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                    </button>
                  </div>
                </div>
              </div>

              {error && (
                <Alert variant="destructive" className="text-right">
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}

              <Button
                type="submit"
                className="w-full h-12 bg-green-500 hover:bg-green-600 text-white font-medium rounded-lg"
                disabled={isLoading}
              >
                {isLoading ? 'מעדכן סיסמה...' : 'עדכן סיסמה'}
              </Button>

              <div className="text-center">
                <button
                  type="button"
                  onClick={() => navigate('/auth')}
                  className="text-sm text-gray-500 hover:text-gray-700 underline"
                >
                  חזור לדף ההתחברות
                </button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default ResetPassword;
