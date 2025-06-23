import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { Eye, EyeOff, ArrowRight, Lock, RefreshCw } from 'lucide-react';

const ResetPassword = () => {
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isValidSession, setIsValidSession] = useState(false);
  const [sessionLoading, setSessionLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const handlePasswordReset = async () => {
      try {
        console.log('=== RESET PASSWORD DEBUG ===');
        console.log('Reset password page loaded');
        console.log('Current URL:', window.location.href);
        console.log('Hash:', window.location.hash);
        console.log('Search params:', window.location.search);
        
        // Parse tokens from URL hash first (standard Supabase format)
        const hashParams = new URLSearchParams(window.location.hash.substring(1));
        const searchParams = new URLSearchParams(window.location.search);
        
        // Get access_token from hash (Supabase standard format)
        let access_token = hashParams.get('access_token');
        let refresh_token = hashParams.get('refresh_token') || '';
        let type = hashParams.get('type');
        
        // Fallback: check search params if not in hash
        if (!access_token) {
          access_token = searchParams.get('access_token');
          refresh_token = searchParams.get('refresh_token') || '';
          type = searchParams.get('type');
        }
        
        console.log('=== TOKEN DETAILS ===');
        console.log('Access token found:', !!access_token);
        console.log('Access token length:', access_token?.length || 0);
        console.log('Access token (first 20 chars):', access_token?.substring(0, 20) + '...');
        console.log('Refresh token found:', !!refresh_token);
        console.log('Refresh token length:', refresh_token?.length || 0);
        console.log('Type:', type);
        console.log('Current timestamp:', new Date().toISOString());
        
        if (access_token && type === 'recovery') {
          console.log('=== ATTEMPTING SESSION SET ===');
          console.log('Setting session with recovery tokens...');
          
          // Set the session with the tokens from the email link
          const { data, error } = await supabase.auth.setSession({
            access_token,
            refresh_token: refresh_token || ''
          });

          console.log('=== SESSION SET RESPONSE ===');
          console.log('Data:', data);
          console.log('Error:', error);

          if (error) {
            console.error('=== SESSION SET ERROR ===');
            console.error('Error message:', error.message);
            console.error('Error code:', error.status);
            console.error('Full error:', error);
            
            // More specific error messages based on error type
            if (error.message.includes('expired')) {
              setError('הקישור לאיפוס הסיסמה פג תוקף. הקישורים תקפים לשעה אחת בלבד. אנא בקש קישור חדש.');
            } else if (error.message.includes('invalid')) {
              setError('הקישור לאיפוס הסיסמה אינו תקין. אנא בקש קישור חדש.');
            } else if (error.message.includes('refresh_token')) {
              setError('שגיאה בטוקן הרענון. אנא בקש קישור חדש לאיפוס הסיסמה.');
            } else {
              setError('שגיאה בטעינת קישור איפוס הסיסמה: ' + error.message);
            }
          } else {
            console.log('=== SESSION SET SUCCESS ===');
            console.log('Session data:', data);
            
            // Verify the session was actually set
            const { data: sessionData, error: sessionError } = await supabase.auth.getSession();
            console.log('=== SESSION VERIFICATION ===');
            console.log('Session verification data:', sessionData);
            console.log('Session verification error:', sessionError);
            
            if (sessionData.session) {
              console.log('Session verification successful');
              console.log('User ID:', sessionData.session.user?.id);
              console.log('User email:', sessionData.session.user?.email);
              setIsValidSession(true);
            } else {
              console.error('Session verification failed - no session found');
              setError('שגיאה בבדיקת תוקף הקישור. אנא בקש קישור חדש לאיפוס הסיסמה.');
            }
          }
        } else {
          console.log('=== INVALID OR MISSING TOKENS ===');
          console.log('Available params - Hash:', Object.fromEntries(hashParams));
          console.log('Available params - Search:', Object.fromEntries(searchParams));
          
          if (!access_token) {
            console.log('No access token found');
            setError('קישור איפוס הסיסמה אינו תקין או חסר פרטים. אנא בקש קישור חדש.');
          } else if (type !== 'recovery') {
            console.log('Wrong type:', type);
            setError('סוג הקישור אינו תואם לאיפוס סיסמה. אנא בקש קישור חדש.');
          } else {
            console.log('Unknown issue with tokens');
            setError('קישור איפוס הסיסמה לא תקין. אנא בקש קישור חדש.');
          }
        }
      } catch (err) {
        console.error('=== UNEXPECTED ERROR ===');
        console.error('Error in handlePasswordReset:', err);
        console.error('Error stack:', err instanceof Error ? err.stack : 'No stack trace');
        setError('שגיאה בטעינת עמוד איפוס הסיסמה. אנא רענן את הדף או בקש קישור חדש.');
      } finally {
        console.log('=== RESET PASSWORD INIT COMPLETE ===');
        setSessionLoading(false);
      }
    };

    handlePasswordReset();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!password.trim() || !confirmPassword.trim()) {
      setError('אנא מלא את כל השדות');
      return;
    }

    if (password.length < 6) {
      setError('הסיסמה חייבת להכיל לפחות 6 תווים');
      return;
    }

    if (password !== confirmPassword) {
      setError('הסיסמאות אינן תואמות');
      return;
    }

    setLoading(true);
    setError('');

    try {
      console.log('=== PASSWORD UPDATE ATTEMPT ===');
      console.log('Updating user password...');
      
      // First verify we still have a valid session
      const { data: sessionData } = await supabase.auth.getSession();
      console.log('Current session check:', !!sessionData.session);
      
      if (!sessionData.session) {
        console.error('No active session for password update');
        setError('הפעלת איפוס הסיסמה פגה. אנא בקש קישור חדש לאיפוס הסיסמה.');
        setLoading(false);
        return;
      }

      const { error } = await supabase.auth.updateUser({
        password: password
      });

      console.log('=== PASSWORD UPDATE RESPONSE ===');
      console.log('Update error:', error);

      if (error) {
        console.error('Password update error:', error);
        if (error.message.includes('expired') || error.message.includes('invalid')) {
          setError('הפעלת איפוס הסיסמה פגה. אנא בקש קישור חדש לאיפוס הסיסמה.');
        } else {
          setError('שגיאה בעדכון הסיסמה: ' + error.message);
        }
      } else {
        console.log('Password updated successfully');
        toast.success('הסיסמה עודכנה בהצלחה!');
        
        // Sign out the user to clear the recovery session
        await supabase.auth.signOut();
        
        // Redirect to login page
        setTimeout(() => {
          navigate('/auth');
        }, 1500);
      }
    } catch (err) {
      console.error('=== PASSWORD UPDATE ERROR ===');
      console.error('Unexpected error:', err);
      setError('שגיאה בלתי צפויה בעדכון הסיסמה. אנא נסה שוב.');
    } finally {
      setLoading(false);
    }
  };

  const handleRetry = () => {
    console.log('=== RETRY ATTEMPT ===');
    setError('');
    setSessionLoading(true);
    // Reload the page to retry the token validation
    window.location.reload();
  };

  if (sessionLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center p-4" dir="rtl">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">בודק תוקף הקישור...</p>
        </div>
      </div>
    );
  }

  if (!isValidSession) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center p-4" dir="rtl">
        <div className="w-full max-w-md">
          <Card className="shadow-xl border-0 bg-white">
            <CardContent className="p-8 text-center">
              <div className="mb-6">
                <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <svg className="w-8 h-8 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </div>
                <h2 className="text-xl font-bold text-gray-900 mb-2">בעיה בקישור איפוס הסיסמה</h2>
                <p className="text-gray-600 mb-4">{error}</p>
                <p className="text-sm text-gray-500 mb-6">
                  ייתכן שהקישור פג תוקף (תקף לשעה אחת בלבד) או שאינו תקין
                </p>
              </div>
              
              <div className="space-y-3">
                <Button onClick={handleRetry} className="w-full" variant="outline">
                  <RefreshCw className="w-4 h-4 ml-2" />
                  נסה שוב
                </Button>
                
                <Link to="/forgot-password" className="block">
                  <Button className="w-full">
                    <ArrowRight className="w-4 h-4 ml-2" />
                    בקש קישור חדש
                  </Button>
                </Link>
                
                <Link to="/auth" className="block">
                  <Button variant="ghost" className="w-full text-sm">
                    חזור לעמוד ההתחברות
                  </Button>
                </Link>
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
            <div className="p-4 rounded-2xl shadow-lg bg-blue-500">
              <Lock className="h-10 w-10 text-white" />
            </div>
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">איפוס סיסמה</h1>
          <p className="text-gray-600">KeyFlow</p>
          <p className="text-sm text-gray-500 mt-1">
            הכנס סיסמה חדשה לחשבון שלך
          </p>
        </div>
        
        <Card className="shadow-xl border-0 bg-white">
          <CardContent className="p-8">
            <form onSubmit={handleSubmit} className="space-y-6" dir="rtl">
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
                    className="text-right h-12 border-gray-200 focus:border-blue-500 focus:ring-blue-500 pl-10 placeholder:text-right"
                    placeholder="הקלד סיסמה חדשה..."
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
                    className="text-right h-12 border-gray-200 focus:border-blue-500 focus:ring-blue-500 pl-10 placeholder:text-right"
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
                className="w-full h-12 text-white font-medium rounded-lg bg-blue-500 hover:bg-blue-600"
                disabled={loading}
              >
                {loading ? 'מעדכן...' : 'עדכן סיסמה'}
              </Button>

              <div className="text-center">
                <Link 
                  to="/auth"
                  className="text-sm text-gray-500 hover:text-gray-700 underline"
                >
                  חזור לעמוד ההתחברות
                </Link>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default ResetPassword;
