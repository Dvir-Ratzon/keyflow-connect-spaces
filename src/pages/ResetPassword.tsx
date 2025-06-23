import { useState, useEffect } from 'react';
import { Link, useSearchParams, useNavigate } from 'react-router-dom';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { User, Wrench, Eye, EyeOff, ArrowRight } from 'lucide-react';

const ResetPassword = () => {
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isValidSession, setIsValidSession] = useState(false);
  const [sessionLoading, setSessionLoading] = useState(true);
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const userType = searchParams.get('type') || 'tenant';

  useEffect(() => {
    const handlePasswordReset = async () => {
      try {
        console.log('=== RESET PASSWORD DEBUG ===');
        console.log('Reset password page loaded');
        console.log('Current URL:', window.location.href);
        console.log('Hash:', window.location.hash);
        console.log('Search params:', window.location.search);
        console.log('User type from params:', userType);
        console.log('Full search params object:', Object.fromEntries(searchParams.entries()));
        
        // Parse tokens from URL hash
        const hashParams = new URLSearchParams(window.location.hash.substring(1));
        const access_token = hashParams.get('access_token');
        const refresh_token = hashParams.get('refresh_token') || '';
        const token_type = hashParams.get('token_type');
        const expires_in = hashParams.get('expires_in');
        
        console.log('Hash params:', Object.fromEntries(hashParams.entries()));
        console.log('Access token found:', !!access_token);
        console.log('Refresh token found:', !!refresh_token);
        console.log('Token type:', token_type);
        console.log('Expires in:', expires_in);

        if (access_token) {
          console.log('Setting session with tokens...');
          // Set the session with the tokens from the email link
          const { data, error } = await supabase.auth.setSession({
            access_token,
            refresh_token
          });

          if (error) {
            console.error('Error setting session:', error);
            setError('קישור איפוס הסיסמה לא תקין או פג תוקף');
          } else {
            console.log('Session set successfully:', data);
            setIsValidSession(true);
          }
        } else {
          console.log('No access token found in URL');
          console.log('Checking for existing session...');
          
          // Check if there's already a valid session
          const { data: { session }, error: sessionError } = await supabase.auth.getSession();
          if (session && !sessionError) {
            console.log('Found existing session:', session);
            setIsValidSession(true);
          } else {
            console.log('No valid session found');
            setError('קישור איפוס הסיסמה לא תקין');
          }
        }
      } catch (err) {
        console.error('Error in handlePasswordReset:', err);
        setError('שגיאה בטעינת עמוד איפוס הסיסמה');
      } finally {
        setSessionLoading(false);
      }
    };

    handlePasswordReset();
  }, [userType, searchParams]);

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
      console.log('Updating user password...');
      const { error } = await supabase.auth.updateUser({
        password: password
      });

      if (error) {
        setError('שגיאה בעדכון הסיסמה');
        console.error('Password update error:', error);
      } else {
        console.log('Password updated successfully');
        toast.success('הסיסמה עודכנה בהצלחה!');
        
        // Redirect to appropriate login page based on user type
        const redirectTo = userType === 'contractor' ? '/login-contractor' : '/auth';
        console.log('Redirecting to:', redirectTo);
        
        setTimeout(() => {
          navigate(redirectTo);
        }, 1500);
      }
    } catch (err) {
      console.error('Unexpected error:', err);
      setError('שגיאה בלתי צפויה');
    } finally {
      setLoading(false);
    }
  };

  const Icon = userType === 'contractor' ? Wrench : User;
  const backLink = userType === 'contractor' ? '/login-contractor' : '/auth';
  const pageTitle = userType === 'contractor' ? 'קבלנים' : 'דיירים';

  if (sessionLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center p-4" dir="rtl">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">טוען...</p>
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
                <h2 className="text-xl font-bold text-gray-900 mb-2">קישור לא תקין</h2>
                <p className="text-gray-600 mb-4">{error}</p>
                <p className="text-sm text-gray-500">
                  אנא בקש קישור חדש לאיפוס סיסמה
                </p>
              </div>
              
              <Link to={backLink}>
                <Button className="w-full" variant="outline">
                  <ArrowRight className="w-4 h-4 ml-2" />
                  חזור לעמוד ההתחברות
                </Button>
              </Link>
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
                    className="text-right h-12 border-gray-200 focus:border-green-500 focus:ring-green-500 pl-10 placeholder:text-right"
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
                    className="text-right h-12 border-gray-200 focus:border-green-500 focus:ring-green-500 pl-10 placeholder:text-right"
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
                {loading ? 'מעדכן...' : 'עדכן סיסמה'}
              </Button>

              <div className="text-center">
                <Link 
                  to={backLink}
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
