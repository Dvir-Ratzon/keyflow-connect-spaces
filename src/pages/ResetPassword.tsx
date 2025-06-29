
import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Eye, EyeOff, KeyRound, CheckCircle } from 'lucide-react';
import { toast } from '@/components/ui/use-toast';

const ResetPassword = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [isValidSession, setIsValidSession] = useState(false);

  useEffect(() => {
    const handleRecoverySession = async () => {
      try {
        console.log('🔍 ResetPassword - Checking for recovery session...');
        
        // First check URL parameters
        const token = searchParams.get('token');
        const type = searchParams.get('type');
        
        console.log('🔑 ResetPassword - URL params:', { token: !!token, type });
        
        // If we have recovery parameters in URL, let Supabase handle them
        if (token && type === 'recovery') {
          console.log('🔄 ResetPassword - Processing recovery token from URL...');
          // The token will be automatically processed by Supabase
          // Just wait a moment for the session to be established
          setTimeout(async () => {
            const { data: { session }, error } = await supabase.auth.getSession();
            if (session && session.user) {
              console.log('✅ ResetPassword - Recovery session established');
              setIsValidSession(true);
            } else {
              console.error('❌ ResetPassword - Failed to establish recovery session:', error);
              setError('קישור איפוס הסיסמה לא תקין או פג תוקף. אנא בקש קישור חדש.');
            }
          }, 1000);
        } else {
          // Check if we already have a valid session (user came from email link)
          const { data: { session }, error } = await supabase.auth.getSession();
          
          if (session && session.user) {
            console.log('✅ ResetPassword - Valid session found');
            setIsValidSession(true);
          } else {
            console.error('❌ ResetPassword - No valid session for password reset');
            setError('קישור איפוס הסיסמה לא תקין או פג תוקף. אנא בקש קישור חדש.');
          }
        }
      } catch (err) {
        console.error('❌ ResetPassword - Error checking recovery session:', err);
        setError('שגיאה בבדיקת הפעלת איפוס הסיסמה.');
      }
    };

    handleRecoverySession();
  }, [searchParams]);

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
      console.log('🔄 ResetPassword - Updating password...');
      const { error } = await supabase.auth.updateUser({
        password: password
      });

      if (error) {
        throw error;
      }

      console.log('✅ ResetPassword - Password updated successfully');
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
      console.error('❌ ResetPassword - Password update error:', err);
      setError('שגיאה בשינוי הסיסמה. נסה שוב.');
    } finally {
      setLoading(false);
    }
  };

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
                    disabled={loading || !isValidSession}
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
                    disabled={loading || !isValidSession}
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

              {error && (
                <Alert variant="destructive" className="text-right">
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}

              <Button
                type="submit"
                className="w-full h-12 bg-blue-500 hover:bg-blue-600 text-white font-medium rounded-lg"
                disabled={loading || !isValidSession}
              >
                {loading ? 'משנה סיסמה...' : 'שנה סיסמה'}
              </Button>

              <div className="text-center">
                <button
                  type="button"
                  onClick={() => navigate('/forgot-password')}
                  className="text-gray-600 hover:text-gray-500 underline font-medium text-sm"
                >
                  צריך קישור חדש?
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
