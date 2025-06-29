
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
import { ResetPasswordLoading } from '@/components/reset-password/ResetPasswordLoading';
import { ResetPasswordSuccess } from '@/components/reset-password/ResetPasswordSuccess';
import { ResetPasswordError } from '@/components/reset-password/ResetPasswordError';

const ResetPassword = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [isCheckingAuth, setIsCheckingAuth] = useState(true);

  useEffect(() => {
    console.log('🔍 ResetPassword - Checking authentication status');
    
    // בדיקת משתמש מחובר
    const checkUser = async () => {
      try {
        const { data: { user }, error } = await supabase.auth.getUser();
        
        if (error) {
          console.error('❌ ResetPassword - Error getting user:', error);
          setError('שגיאה בבדיקת הזדהות המשתמש');
          setIsCheckingAuth(false);
          return;
        }

        if (user) {
          console.log('✅ ResetPassword - User authenticated:', user.id);
          setUser(user);
        } else {
          console.log('⚠️ ResetPassword - No authenticated user found');
          setError('יש להיכנס כדי לאפס סיסמה');
        }
      } catch (err) {
        console.error('❌ ResetPassword - Error in checkUser:', err);
        setError('שגיאה בבדיקת זדהות המשתמש');
      } finally {
        setIsCheckingAuth(false);
      }
    };

    // Set up auth state listener
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        console.log('🔄 ResetPassword - Auth state changed:', event, {
          hasSession: !!session,
          userId: session?.user?.id
        });

        if (event === 'PASSWORD_RECOVERY' || event === 'SIGNED_IN') {
          console.log('✅ ResetPassword - Valid auth event detected');
          setUser(session?.user || null);
          setError('');
        } else if (event === 'SIGNED_OUT') {
          console.log('🚪 ResetPassword - User signed out');
          setUser(null);
          setError('יש להיכנס כדי לאפס סיסמה');
        }
      }
    );

    checkUser();

    return () => {
      subscription.unsubscribe();
    };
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
      console.log('🔄 ResetPassword - Updating password for user:', user?.id);
      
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

  const handleNavigateToAuth = () => {
    navigate('/auth');
  };

  const handleRequestNewLink = () => {
    navigate('/forgot-password');
  };

  // הצגת מסך הצלחה
  if (success) {
    return <ResetPasswordSuccess onNavigateToAuth={handleNavigateToAuth} />;
  }

  // הצגת מסך טעינה
  if (isCheckingAuth) {
    return <ResetPasswordLoading />;
  }

  // הצגת מסך שגיאה אם אין משתמש מחובר
  if (error && !user) {
    return (
      <ResetPasswordError 
        error={error}
        onRequestNewLink={handleRequestNewLink}
        onNavigateToAuth={handleNavigateToAuth}
      />
    );
  }

  // הצגת טופס איפוס סיסמה למשתמש מחובר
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
          <p className="text-gray-600">הזן סיסמה חדשה לחשבון שלך</p>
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
                  onClick={handleNavigateToAuth}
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
