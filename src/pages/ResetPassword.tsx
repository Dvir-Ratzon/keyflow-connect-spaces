
import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams, useLocation } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Eye, EyeOff, KeyRound, CheckCircle, AlertTriangle, RefreshCcw } from 'lucide-react';
import { toast } from '@/components/ui/use-toast';

const ResetPassword = () => {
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
        
        // First, check if we already have a valid session
        const { data: { session }, error: sessionError } = await supabase.auth.getSession();
        
        if (session && session.user) {
          console.log('✅ ResetPassword - Found active session');
          setIsValidSession(true);
          return;
        }
        
        // Try to extract token from various sources
        let token = null;
        let type = null;
        
        // From URL search params
        token = searchParams.get('token');
        type = searchParams.get('type');
        
        // From hash parameters
        if (!token && window.location.hash) {
          const hashParams = new URLSearchParams(window.location.hash.substring(1));
          token = hashParams.get('access_token') || hashParams.get('token');
          type = hashParams.get('type') || 'recovery';
        }
        
        console.log('🔍 ResetPassword - Token extraction result:', { 
          hasToken: !!token, 
          type, 
          tokenLength: token ? token.length : 0 
        });
        
        if (token && type === 'recovery') {
          console.log('✅ ResetPassword - Found recovery token, attempting verification');
          
          // Handle the special {TOKEN} placeholder case
          if (token === '{TOKEN}') {
            console.log('⚠️ ResetPassword - Token is placeholder');
            setTokenError(true);
            setError('קישור איפוס הסיסמה לא תקין. זה נראה כמו שגיאה בתבנית המייל.');
            return;
          }
          
          try {
            // Try to verify the token with Supabase
            const { data, error } = await supabase.auth.verifyOtp({
              token_hash: token,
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
              return;
            }
            
            if (data.session) {
              console.log('✅ ResetPassword - Token verified successfully');
              setIsValidSession(true);
              return;
            } else {
              console.log('⚠️ ResetPassword - Token verified but no session created');
              setTokenError(true);
              setError('קישור איפוס הסיסמה לא יצר הפעלה תקינה. נסה שוב או בקש קישור חדש.');
              return;
            }
          } catch (verifyError) {
            console.error('❌ ResetPassword - Token verification exception:', verifyError);
            setTokenError(true);
            setError('שגיאה בבדיקת קישור איפוס הסיסמה. נסה שוב או בקש קישור חדש.');
            return;
          }
        }
        
        // If we get here, no valid token or session was found
        console.error('❌ ResetPassword - No valid token or session found');
        setTokenError(true);
        setError('קישור איפוס הסיסמה לא נמצא או לא תקין. אנא בקש קישור חדש.');
        
      } catch (err) {
        console.error('❌ ResetPassword - Session check error:', err);
        setTokenError(true);
        setError('שגיאה בבדיקת הפעלת איפוס הסיסמה. נסה שוב או בקש קישור חדש.');
      } finally {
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

  // Show loading while checking session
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

  // Show error state for invalid/expired tokens
  if (tokenError) {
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
                  <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                    <h3 className="font-medium text-yellow-800 mb-2">מה יכול לעזור?</h3>
                    <ul className="text-sm text-yellow-700 space-y-1 text-right">
                      <li>• לוודא שלחצת על הקישור תוך שעה מקבלת המייל</li>
                      <li>• לוודא שלא השתמשת בקישור בעבר</li>
                      <li>• לבקש קישור איפוס חדש</li>
                      <li>• לבדוק את תיקיית הספאם במייל</li>
                    </ul>
                  </div>

                  <div className="space-y-3">
                    <Button
                      onClick={handleRequestNewLink}
                      className="w-full h-12 bg-blue-500 hover:bg-blue-600 text-white font-medium"
                    >
                      <RefreshCcw className="h-4 w-4 ml-2" />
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
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  // Show password reset form for valid sessions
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
            {error && !tokenError && (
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

              <Button
                type="submit"
                className="w-full h-12 bg-blue-500 hover:bg-blue-600 text-white font-medium rounded-lg"
                disabled={loading || !isValidSession}
              >
                {loading ? 'מעדכן סיסמה...' : 'עדכן סיסמה'}
              </Button>

              <div className="text-center space-y-2">
                <button
                  type="button"
                  onClick={() => navigate('/auth')}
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
};

export default ResetPassword;
