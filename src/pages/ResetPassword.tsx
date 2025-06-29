
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Eye, EyeOff, KeyRound, CheckCircle, AlertTriangle } from 'lucide-react';
import { toast } from '@/hooks/use-toast';

const ResetPassword = () => {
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

  useEffect(() => {
    const checkSessionAndSetupListeners = async () => {
      console.log('🔍 ResetPassword - Starting session check');
      
      // Set up auth state listener to detect PASSWORD_RECOVERY events
      const { data: { subscription } } = supabase.auth.onAuthStateChange(
        async (event, session) => {
          console.log('🔄 ResetPassword - Auth state changed:', event, {
            hasSession: !!session,
            userId: session?.user?.id
          });

          if (event === 'PASSWORD_RECOVERY' || event === 'SIGNED_IN') {
            console.log('✅ ResetPassword - Valid recovery event or signed in user detected');
            setIsValidSession(true);
            setIsCheckingSession(false);
          } else if (event === 'SIGNED_OUT') {
            console.log('🚪 ResetPassword - User signed out');
            setIsValidSession(false);
            setIsCheckingSession(false);
          }
        }
      );

      // Check for existing session
      try {
        const { data: { session }, error: sessionError } = await supabase.auth.getSession();
        
        if (sessionError) {
          console.error('❌ ResetPassword - Session error:', sessionError);
          setError('שגיאה בבדיקת הסשן');
          setIsCheckingSession(false);
          return;
        }

        if (session && session.user) {
          console.log('✅ ResetPassword - Found existing session');
          setIsValidSession(true);
        } else {
          console.log('⚠️ ResetPassword - No existing session found');
          setError('קישור איפוס הסיסמה לא תקין או פג תוקף');
        }
      } catch (err) {
        console.error('❌ ResetPassword - Error checking session:', err);
        setError('שגיאה בבדיקת הפעלת איפוס הסיסמה');
      } finally {
        setIsCheckingSession(false);
      }

      // Cleanup function
      return () => {
        subscription.unsubscribe();
      };
    };

    checkSessionAndSetupListeners();
  }, []);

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

    setLoading(true);

    try {
      console.log('🔄 ResetPassword - Attempting to update password');
      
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
        title: 'הסיסמה שונתה בהצלחה',
        description: 'כעת תוכל להתחבר עם הסיסמה החדשה',
      });

      setTimeout(() => {
        navigate('/auth');
      }, 3000);

    } catch (err: any) {
      console.error('❌ ResetPassword - Password reset error:', err);
      setError(err.message || 'שגיאה בשינוי הסיסמה. נסה שוב.');
    } finally {
      setLoading(false);
    }
  };

  // הצגת מסך הצלחה
  if (success) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center p-4" dir="rtl">
        <div className="w-full max-w-md">
          <div className="text-center mb-8">
            <div className="flex items-center justify-center mb-6">
              <div className="bg-green-500 p-4 rounded-2xl shadow-lg">
                <CheckCircle className="h-10 w-10 text-white" />
              </div>
            </div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">הסיסמה שונתה</h1>
            <p className="text-gray-600">הסיסמה עודכנה בהצלחה</p>
          </div>

          <Card className="shadow-xl border-0 bg-white">
            <CardContent className="p-8">
              <div className="text-center space-y-4">
                <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                  <p className="text-green-800 font-medium">
                    הסיסמה שלך שונתה בהצלחה!
                  </p>
                  <p className="text-green-700 text-sm mt-1">
                    כעת תוכל להתחבר עם הסיסמה החדשה
                  </p>
                </div>
                
                <p className="text-sm text-gray-600">
                  תועבר אוטומטית לדף ההתחברות בעוד מספר שניות...
                </p>

                <Button
                  onClick={() => navigate('/auth')}
                  className="w-full h-12 bg-green-500 hover:bg-green-600 text-white font-medium"
                >
                  המשך להתחברות
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  // הצגת מסך טעינה
  if (isCheckingSession) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center p-4" dir="rtl">
        <div className="w-full max-w-md">
          <div className="text-center mb-8">
            <div className="flex items-center justify-center mb-6">
              <div className="bg-blue-500 p-4 rounded-2xl shadow-lg">
                <KeyRound className="h-10 w-10 text-white" />
              </div>
            </div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">בודק קישור...</h1>
            <p className="text-gray-600">מאמת את קישור איפוס הסיסמה</p>
          </div>

          <Card className="shadow-xl border-0 bg-white">
            <CardContent className="p-8">
              <div className="text-center">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500 mx-auto mb-4"></div>
                <p className="text-gray-600">טוען...</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  // הצגת מסך שגיאה
  if (error && !isValidSession) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center p-4" dir="rtl">
        <div className="w-full max-w-md">
          <div className="text-center mb-8">
            <div className="flex items-center justify-center mb-6">
              <div className="bg-orange-500 p-4 rounded-2xl shadow-lg">
                <AlertTriangle className="h-10 w-10 text-white" />
              </div>
            </div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">בעיה בקישור</h1>
            <p className="text-gray-600">קישור איפוס הסיסמה לא תקין</p>
          </div>

          <Card className="shadow-xl border-0 bg-white">
            <CardContent className="p-8">
              <div className="text-center space-y-6">
                <Alert variant="destructive">
                  <AlertTriangle className="h-4 w-4" />
                  <AlertDescription className="text-right">
                    {error}
                  </AlertDescription>
                </Alert>

                <div className="space-y-4">
                  <Button
                    onClick={() => navigate('/forgot-password')}
                    className="w-full h-12 bg-blue-500 hover:bg-blue-600 text-white font-medium"
                  >
                    בקש קישור איפוס חדש
                  </Button>

                  <Button
                    onClick={() => navigate('/auth')}
                    variant="outline"
                    className="w-full h-12"
                  >
                    חזור לדף הכניסה
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  // הצגת טופס איפוס סיסמה (תמיד מוצג כאשר יש סשן תקין)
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
                    className="text-right h-12 border-gray-200 focus:border-blue-500 focus:ring-blue-500 pl-10 placeholder:text-right"
                    placeholder="הקלד שוב את הסיסמה החדשה..."
                    disabled={loading}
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

              <Button
                type="submit"
                className="w-full h-12 bg-blue-500 hover:bg-blue-600 text-white font-medium rounded-lg"
                disabled={loading}
              >
                {loading ? 'מעדכן סיסמה...' : 'עדכן סיסמה'}
              </Button>

              <div className="text-center">
                <button
                  type="button"
                  onClick={() => navigate('/auth')}
                  className="text-sm text-blue-600 hover:text-blue-500 underline"
                >
                  חזור לדף הכניסה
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
