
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
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [isValidSession, setIsValidSession] = useState(false);
  const [checkingSession, setCheckingSession] = useState(true);

  console.log('🔥 ResetPassword - Component rendered');
  console.log('🔥 ResetPassword - URL params:', Object.fromEntries(searchParams));

  // בדיקת סשן תקין לאיפוס סיסמה
  useEffect(() => {
    const checkRecoverySession = async () => {
      console.log('🔥 ResetPassword - Checking recovery session...');
      
      try {
        // בדיקת סשן נוכחי
        const { data: { session }, error: sessionError } = await supabase.auth.getSession();
        console.log('🔥 ResetPassword - Current session:', { session, error: sessionError });
        
        if (session && session.user) {
          console.log('✅ ResetPassword - Valid recovery session found');
          setIsValidSession(true);
        } else {
          console.log('❌ ResetPassword - No valid session found');
          setError('קישור איפוס הסיסמה לא תקין או שפג תוקפו');
        }
      } catch (err) {
        console.error('❌ ResetPassword - Session check error:', err);
        setError('שגיאה בבדיקת הסשן');
      } finally {
        setCheckingSession(false);
      }
    };

    checkRecoverySession();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    console.log('🔥 ResetPassword - Form submitted');
    
    if (password !== confirmPassword) {
      setError('הסיסמאות לא תואמות');
      return;
    }
    
    if (password.length < 6) {
      setError('הסיסמה חייבת להכיל לפחות 6 תווים');
      return;
    }

    setLoading(true);
    setError('');

    try {
      console.log('🔥 ResetPassword - Updating password...');
      const { error } = await supabase.auth.updateUser({ password });

      if (error) {
        console.error('❌ ResetPassword - Password update error:', error);
        setError('שגיאה בשינוי הסיסמה: ' + error.message);
      } else {
        console.log('✅ ResetPassword - Password updated successfully');
        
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

  // מצב טעינה
  if (checkingSession) {
    console.log('🔍 ResetPassword - Showing loading state');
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

  // מצב שגיאה - קישור לא תקין
  if (!isValidSession) {
    console.log('🔍 ResetPassword - Showing error state');
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center p-4" dir="rtl">
        <div className="w-full max-w-md">
          <div className="text-center mb-8">
            <div className="flex items-center justify-center mb-6">
              <div className="bg-orange-500 p-4 rounded-2xl shadow-lg">
                <AlertTriangle className="h-10 w-10 text-white" />
              </div>
            </div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">קישור לא תקין</h1>
            <p className="text-gray-600">קישור איפוס הסיסמה פג או לא תקין</p>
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

  // טופס איפוס סיסמה
  console.log('🔍 ResetPassword - Showing main form');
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
                    onClick={() => navigate('/forgot-password')}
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
