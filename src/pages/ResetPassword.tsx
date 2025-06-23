
import { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { User, Wrench, Eye, EyeOff, CheckCircle } from 'lucide-react';
import { Spinner } from '@/components/ui/spinner';

const ResetPassword = () => {
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [checking, setChecking] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [userType, setUserType] = useState<'tenant' | 'contractor'>('tenant');
  const [validToken, setValidToken] = useState(false);
  const [userEmail, setUserEmail] = useState('');

  useEffect(() => {
    const checkPasswordRecoveryToken = async () => {
      try {
        console.log('Checking for password recovery session...');
        
        // Parse the URL hash for access_token and refresh_token
        const hashParams = new URLSearchParams(window.location.hash.substring(1));
        const accessToken = hashParams.get('access_token');
        const refreshToken = hashParams.get('refresh_token');
        const tokenType = hashParams.get('type');
        
        console.log('Hash params:', { 
          accessToken: accessToken ? 'present' : 'missing', 
          refreshToken: refreshToken ? 'present' : 'missing', 
          tokenType 
        });
        
        if (accessToken && refreshToken && tokenType === 'recovery') {
          console.log('Setting session from hash tokens...');
          
          // Set the session using the tokens from URL hash
          const { data, error } = await supabase.auth.setSession({
            access_token: accessToken,
            refresh_token: refreshToken
          });
          
          if (error) {
            console.error('Error setting session:', error);
            setError('קישור איפוס הסיסמה לא תקין או פג תוקף');
          } else {
            console.log('Session set successfully for password recovery');
            setValidToken(true);
            
            // Get user email from the session
            if (data.user?.email) {
              setUserEmail(data.user.email);
              
              // Try to determine user type from URL params or profile
              const urlUserType = searchParams.get('type');
              if (urlUserType === 'contractor' || urlUserType === 'tenant') {
                setUserType(urlUserType);
              } else {
                // Try to fetch user profile to determine type
                try {
                  const { data: profile } = await supabase
                    .from('profiles')
                    .select('role')
                    .eq('id', data.user.id)
                    .single();
                  
                  if (profile?.role === 'contractor') {
                    setUserType('contractor');
                  }
                } catch (err) {
                  console.log('Could not determine user type, defaulting to tenant');
                }
              }
            }
          }
        } else {
          // Also check URL params as fallback
          const urlAccessToken = searchParams.get('access_token');
          const urlRefreshToken = searchParams.get('refresh_token');
          
          if (urlAccessToken && urlRefreshToken) {
            console.log('Setting session from URL params...');
            const { data, error } = await supabase.auth.setSession({
              access_token: urlAccessToken,
              refresh_token: urlRefreshToken
            });
            
            if (error) {
              console.error('Error setting session:', error);
              setError('קישור איפוס הסיסמה לא תקין או פג תוקף');
            } else {
              console.log('Session set successfully from URL params');
              setValidToken(true);
              if (data.user?.email) {
                setUserEmail(data.user.email);
              }
            }
          } else {
            console.log('No recovery tokens found in URL');
            setError('קישור איפוס הסיסמה לא תקין או פג תוקף');
          }
        }
      } catch (err) {
        console.error('Error checking recovery token:', err);
        setError('שגיאה בבדיקת הקישור');
      } finally {
        setChecking(false);
      }
    };

    checkPasswordRecoveryToken();
  }, [searchParams]);

  const validatePassword = (pwd: string) => {
    if (pwd.length < 6) {
      return 'הסיסמה חייבת להכיל לפחות 6 תווים';
    }
    return '';
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!password.trim() || !confirmPassword.trim()) {
      setError('אנא מלא את כל השדות');
      return;
    }

    const passwordError = validatePassword(password);
    if (passwordError) {
      setError(passwordError);
      return;
    }

    if (password !== confirmPassword) {
      setError('הסיסמאות אינן תואמות');
      return;
    }

    setLoading(true);
    setError('');

    try {
      console.log('Updating password...');
      const { error } = await supabase.auth.updateUser({
        password: password
      });

      if (error) {
        console.error('Password update error:', error);
        setError('שגיאה בעדכון הסיסמה: ' + error.message);
      } else {
        console.log('Password updated successfully');
        setSuccess(true);
        toast.success('הסיסמה עודכנה בהצלחה!');
        
        // Sign out the user after password reset to ensure clean state
        setTimeout(async () => {
          await supabase.auth.signOut();
          // Redirect to appropriate login page based on user type
          if (userType === 'contractor') {
            navigate('/login-contractor');
          } else {
            navigate('/auth');
          }
        }, 2000);
      }
    } catch (err) {
      console.error('Unexpected error:', err);
      setError('שגיאה בלתי צפויה');
    } finally {
      setLoading(false);
    }
  };

  const Icon = userType === 'contractor' ? Wrench : User;
  const pageTitle = userType === 'contractor' ? 'קבלנים' : 'דיירים';

  // Show loading while checking token
  if (checking) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center p-4" dir="rtl">
        <div className="text-center">
          <Spinner size="lg" className="mx-auto mb-4" />
          <p className="text-gray-600">בודק את קישור איפוס הסיסמה...</p>
        </div>
      </div>
    );
  }

  // Show error if token is invalid
  if (!validToken) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center p-4" dir="rtl">
        <div className="w-full max-w-md">
          <div className="text-center mb-8">
            <div className="flex items-center justify-center mb-6">
              <div className="bg-red-500 p-4 rounded-2xl shadow-lg">
                <Icon className="h-10 w-10 text-white" />
              </div>
            </div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">קישור לא תקין</h1>
            <p className="text-gray-600">{pageTitle}</p>
          </div>
          
          <Card className="shadow-xl border-0 bg-white">
            <CardContent className="p-8 text-center">
              <Alert variant="destructive" className="text-right mb-6">
                <AlertDescription>{error}</AlertDescription>
              </Alert>
              
              <p className="text-gray-600 mb-6">
                קישור איפוס הסיסמה לא תקין או פג תוקף. אנא בקש קישור חדש.
              </p>
              
              <div className="space-y-3">
                <Button 
                  onClick={() => navigate(`/forgot-password?type=${userType}`)}
                  className="w-full"
                >
                  בקש קישור חדש לאיפוס סיסמה
                </Button>
                
                <Button 
                  variant="outline" 
                  onClick={() => navigate(userType === 'contractor' ? '/login-contractor' : '/auth')}
                  className="w-full"
                >
                  חזור לעמוד ההתחברות
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  // Show success message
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
            <h1 className="text-3xl font-bold text-gray-900 mb-2">הסיסמה עודכנה!</h1>
            <p className="text-gray-600">{pageTitle}</p>
          </div>
          
          <Card className="shadow-xl border-0 bg-white">
            <CardContent className="p-8 text-center">
              <div className="mb-6">
                <h2 className="text-xl font-bold text-gray-900 mb-2">הסיסמה שונתה בהצלחה!</h2>
                <p className="text-gray-600 mb-4">
                  הסיסמה שלך עודכנה בהצלחה. אתה מועבר לעמוד ההתחברות...
                </p>
                <div className="flex items-center justify-center">
                  <Spinner size="sm" className="mr-2" />
                  <span className="text-sm text-gray-500">מעביר...</span>
                </div>
              </div>
              
              <Button 
                variant="outline" 
                onClick={() => {
                  supabase.auth.signOut();
                  navigate(userType === 'contractor' ? '/login-contractor' : '/auth');
                }}
                className="w-full"
              >
                עבור לעמוד ההתחברות עכשיו
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  // Show password reset form
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center p-4" dir="rtl">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="flex items-center justify-center mb-6">
            <div className={`p-4 rounded-2xl shadow-lg ${userType === 'contractor' ? 'bg-blue-500' : 'bg-green-500'}`}>
              <Icon className="h-10 w-10 text-white" />
            </div>
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">איפוס סיסמה</h1>
          <p className="text-gray-600">{pageTitle}</p>
          <p className="text-sm text-gray-500 mt-1">
            הכנס סיסמה חדשה לחשבון שלך
          </p>
        </div>
        
        <Card className="shadow-xl border-0 bg-white">
          <CardContent className="p-8">
            <form onSubmit={handleSubmit} className="space-y-6" dir="rtl">
              {userEmail && (
                <div className="space-y-2">
                  <Label className="text-right block text-sm font-medium text-gray-700">
                    אימייל
                  </Label>
                  <Input
                    type="email"
                    value={userEmail}
                    disabled
                    className="text-right h-12 border-gray-200 bg-gray-50"
                    dir="rtl"
                  />
                </div>
              )}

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
                    className={`text-right h-12 border-gray-200 pl-10 placeholder:text-right ${
                      userType === 'contractor' 
                        ? 'focus:border-blue-500 focus:ring-blue-500' 
                        : 'focus:border-green-500 focus:ring-green-500'
                    }`}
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
                  אימוד סיסמה
                </Label>
                <div className="relative">
                  <Input
                    id="confirmPassword"
                    type={showConfirmPassword ? 'text' : 'password'}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    required
                    className={`text-right h-12 border-gray-200 pl-10 placeholder:text-right ${
                      userType === 'contractor' 
                        ? 'focus:border-blue-500 focus:ring-blue-500' 
                        : 'focus:border-green-500 focus:ring-green-500'
                    }`}
                    placeholder="הקלד את הסיסמה שוב..."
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

              {error && (
                <Alert variant="destructive" className="text-right">
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}

              <Button 
                type="submit" 
                className={`w-full h-12 text-white font-medium rounded-lg ${
                  userType === 'contractor' 
                    ? 'bg-blue-500 hover:bg-blue-600' 
                    : 'bg-green-500 hover:bg-green-600'
                }`}
                disabled={loading}
              >
                {loading ? (
                  <div className="flex items-center justify-center">
                    <Spinner size="sm" className="mr-2" />
                    מעדכן...
                  </div>
                ) : (
                  'עדכן סיסמה'
                )}
              </Button>

              <div className="text-center">
                <button
                  type="button"
                  onClick={() => navigate(userType === 'contractor' ? '/login-contractor' : '/auth')}
                  className="text-sm text-gray-500 hover:text-gray-700 underline"
                >
                  חזור לעמוד ההתחברות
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
