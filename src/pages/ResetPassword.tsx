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
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [isValidSession, setIsValidSession] = useState(false);
  const [isCheckingSession, setIsCheckingSession] = useState(true);
  const navigate = useNavigate();
  useEffect(() => {
    const handlePasswordReset = async () => {
      try {
        console.log('🔍 DEBUG: Reset Password Page Loaded');
        console.log('🔍 Current URL:', window.location.href);
        console.log('🔍 Hash:', window.location.hash);
        console.log('🔍 Pathname:', window.location.pathname);

        // Extract tokens from URL hash
        const hashParams = new URLSearchParams(window.location.hash.substring(1));
        const access_token = hashParams.get("access_token");
        const refresh_token = hashParams.get("refresh_token");
        const type = hashParams.get("type");

        console.log('🔍 Hash params:', {
          access_token: access_token ? 'present' : 'missing',
          refresh_token: refresh_token ? 'present' : 'missing',
          type: type
        });

        if (access_token && refresh_token) {
          console.log('✅ Tokens found, setting session...');

          const { data, error } = await supabase.auth.setSession({
            access_token,
            refresh_token
          });

          if (error) {
            console.error('❌ Error setting session:', error);
            setError(`שגיאה בהגדרת Session: ${error.message}`);
            setIsCheckingSession(false);
            return;
          }

          if (data.session) {
            console.log('✅ Session established successfully');
            setIsValidSession(true);
            toast.success('אומת בהצלחה! כעת תוכל לעדכן את הסיסמה');

            // Clean URL
            window.history.replaceState({}, document.title, '/reset-password');
          }
        } else {
          console.log('🔍 No tokens in URL, checking existing session...');
          // Maybe user is already authenticated
          const { data: { session } } = await supabase.auth.getSession();
          console.log('🔍 Existing session:', session ? 'found' : 'not found');

          if (session) {
            console.log('✅ Existing session found');
            setIsValidSession(true);
            toast.success('תוכל לעדכן את הסיסמה');
          } else {
            console.log('❌ No valid session found');
            setError('לא נמצא קישור איפוס סיסמה תקין. אנא בקש קישור חדש לאיפוס סיסמה.');
            // Don't navigate immediately - let user see the error
          }
        }
      } catch (err) {
        console.error('❌ Error:', err);
        setError(`שגיאה בטעינת הדף: ${err}`);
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
      console.log('Updating password...');
      const { error } = await supabase.auth.updateUser({
        password: newPassword
      });

      if (error) {
        console.error('Password update error:', error);
        setError('שגיאה בעדכון הסיסמה. אנא נסה שוב.');
      } else {
        console.log('✅ Password updated successfully');
        toast.success('הסיסמה עודכנה בהצלחה!');

        // Sign out and redirect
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
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center p-4" dir="rtl">
        <div className="w-full max-w-md">
          <div className="text-center mb-8">
            <div className="flex items-center justify-center mb-6">
              <div className="bg-red-500 p-4 rounded-2xl shadow-lg">
                <Lock className="h-10 w-10 text-white" />
              </div>
            </div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">איפוס סיסמה</h1>
            <p className="text-gray-600">שגיאה בטעינת קישור איפוס הסיסמה</p>
          </div>

          <Card className="shadow-xl border-0 bg-white">
            <CardContent className="p-8">
              {error && (
                <Alert variant="destructive" className="text-right mb-4">
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}

              <div className="text-center space-y-4">
                <p className="text-gray-600">
                  נראה שהקישור לאיפוס הסיסמה לא תקין או שפג תוקפו.
                </p>
                <p className="text-gray-600">
                  אנא בקש קישור חדש לאיפוס סיסמה.
                </p>

                <div className="space-y-3">
                  <Button
                    onClick={() => navigate('/auth')}
                    className="w-full h-12 bg-green-500 hover:bg-green-600 text-white font-medium rounded-lg"
                  >
                    חזור לדף ההתחברות
                  </Button>

                  <Button
                    variant="outline"
                    onClick={() => window.location.reload()}
                    className="w-full h-12 border-green-500 text-green-500 hover:bg-green-50 font-medium rounded-lg"
                  >
                    נסה שוב
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center p-4" dir="rtl">
      <div className="w-full max-w-md">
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
