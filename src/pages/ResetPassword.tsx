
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

const ResetPassword = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [isValidating, setIsValidating] = useState(true);
  const [hasValidSession, setHasValidSession] = useState(false);

  console.log('🔍 ResetPassword - Component rendered');
  console.log('🔍 ResetPassword - URL:', window.location.href);
  console.log('🔍 ResetPassword - Search params:', Object.fromEntries(searchParams.entries()));

  useEffect(() => {
    let mounted = true;

    const validateSession = async () => {
      console.log('🔍 ResetPassword - Starting validation');
      
      try {
        // Check current session
        const { data: { session } } = await supabase.auth.getSession();
        console.log('🔍 ResetPassword - Current session:', !!session);
        
        if (session && mounted) {
          console.log('✅ ResetPassword - Valid session found');
          setHasValidSession(true);
          setIsValidating(false);
          return;
        }

        // Try to get tokens from URL
        let accessToken = searchParams.get('access_token') || searchParams.get('token');
        let refreshToken = searchParams.get('refresh_token');
        let type = searchParams.get('type');

        console.log('🔍 ResetPassword - Tokens from search:', { 
          hasAccessToken: !!accessToken, 
          hasRefreshToken: !!refreshToken, 
          type 
        });

        // Check hash if no tokens in search params
        if (!accessToken && window.location.hash) {
          const hashParams = new URLSearchParams(window.location.hash.substring(1));
          accessToken = hashParams.get('access_token');
          refreshToken = hashParams.get('refresh_token');
          type = hashParams.get('type') || 'recovery';
          
          console.log('🔍 ResetPassword - Tokens from hash:', { 
            hasAccessToken: !!accessToken, 
            hasRefreshToken: !!refreshToken, 
            type 
          });
        }

        if (accessToken && mounted) {
          console.log('🔄 ResetPassword - Attempting to verify token');
          
          try {
            const { data, error } = await supabase.auth.verifyOtp({
              token_hash: accessToken,
              type: 'recovery'
            });

            if (error) {
              console.error('❌ ResetPassword - Token verification failed:', error);
              setError('קישור איפוס הסיסמה פג תוקף או לא תקין');
            } else if (data.session && mounted) {
              console.log('✅ ResetPassword - Token verified successfully');
              setHasValidSession(true);
            } else {
              console.log('⚠️ ResetPassword - Token verified but no session');
              setError('קישור איפוס הסיסמה לא יצר הפעלה תקינה');
            }
          } catch (err) {
            console.error('❌ ResetPassword - Token verification error:', err);
            setError('שגיאה בבדיקת קישור איפוס הסיסמה');
          }
        } else {
          console.log('❌ ResetPassword - No valid token found');
          setError('קישור איפוס הסיסמה לא נמצא או לא תקין');
        }
      } catch (err) {
        console.error('❌ ResetPassword - Validation error:', err);
        setError('שגיאה בטעינת דף איפוס הסיסמה');
      }

      if (mounted) {
        setIsValidating(false);
      }
    };

    validateSession();

    return () => {
      mounted = false;
    };
  }, [searchParams]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    console.log('🔄 ResetPassword - Form submitted');
    
    if (password.length < 6) {
      setError('הסיסמה חייבת להכיל לפחות 6 תווים');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const { error } = await supabase.auth.updateUser({ password });

      if (error) {
        console.error('❌ ResetPassword - Password update error:', error);
        setError('שגיאה בשינוי הסיסמה. נסה שוב.');
      } else {
        console.log('✅ ResetPassword - Password updated successfully');
        setSuccess(true);
        
        toast({
          title: 'הסיסמה שונתה בהצלחה!',
          description: 'כעת תוכל להתחבר עם הסיסמה החדשה',
        });

        setTimeout(() => {
          navigate('/auth');
        }, 2000);
      }
    } catch (err) {
      console.error('❌ ResetPassword - Submit error:', err);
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

  console.log('🔍 ResetPassword - Render state:', {
    isValidating,
    hasValidSession,
    success,
    hasError: !!error
  });

  // Always render loading state first
  if (isValidating) {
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

  // Success state
  if (success) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center p-4" dir="rtl">
        <div className="w-full max-w-md">
          <div className="text-center mb-8">
            <div className="flex items-center justify-center mb-6">
              <div className="bg-green-500 p-4 rounded-2xl shadow-lg">
                <KeyRound className="h-10 w-10 text-white" />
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
                  תועבר אוטומטית לדף ההתחברות...
                </p>

                <Button
                  onClick={handleBackToLogin}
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

  // Valid session - show reset form
  if (hasValidSession) {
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
                  <Label htmlFor="password" className="text-right block">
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
                      placeholder="הקלד סיסמה חדשה"
                      disabled={loading}
                      className="text-right pr-12"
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

  // Error state - always show this as fallback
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
                  {error || 'קישור איפוס הסיסמה לא תקין'}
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
                    בקש קישור איפוס חדש
                  </Button>

                  <Button
                    onClick={handleBackToLogin}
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
};

export default ResetPassword;
