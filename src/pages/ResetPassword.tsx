
import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Lock, Eye, EyeOff, CheckCircle } from 'lucide-react';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';

const resetPasswordSchema = z.object({
  newPassword: z.string().min(6, 'הסיסמה החדשה חייבת להכיל לפחות 6 תווים'),
  confirmPassword: z.string().min(1, 'נדרש לאמת את הסיסמה החדשה'),
}).refine((data) => data.newPassword === data.confirmPassword, {
  message: 'הסיסמאות אינן תואמות',
  path: ['confirmPassword'],
});

type ResetPasswordForm = z.infer<typeof resetPasswordSchema>;

const ResetPassword = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [success, setSuccess] = useState(false);
  const [tokenValid, setTokenValid] = useState<boolean | null>(null);
  const [userInfo, setUserInfo] = useState<{ email?: string; role?: string } | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<ResetPasswordForm>({
    resolver: zodResolver(resetPasswordSchema),
  });

  useEffect(() => {
    const checkToken = async () => {
      try {
        console.log('Checking reset token...');
        const hashParams = new URLSearchParams(window.location.hash.substring(1));
        const accessToken = hashParams.get('access_token');
        const type = hashParams.get('type');

        console.log('Reset token check:', { accessToken: !!accessToken, type });

        if (accessToken && type === 'recovery') {
          // Set the session with the recovery token
          const { data, error } = await supabase.auth.setSession({
            access_token: accessToken,
            refresh_token: hashParams.get('refresh_token') || '',
          });

          if (error) {
            console.error('Error setting session:', error);
            setTokenValid(false);
            toast.error('קישור איפוס הסיסמה אינו תקין או פג תוקפו');
          } else {
            console.log('Recovery session set successfully');
            setTokenValid(true);
            
            // Get user info from session instead of using useAuth
            if (data.session?.user) {
              setUserInfo({
                email: data.session.user.email,
                role: data.session.user.user_metadata?.role || 'unknown'
              });
            }
          }
        } else {
          console.log('No valid recovery token found');
          setTokenValid(false);
          toast.error('קישור איפוס הסיסמה אינו תקין');
        }
      } catch (error) {
        console.error('Error processing recovery token:', error);
        setTokenValid(false);
        toast.error('שגיאה בעיבוד קישור איפוס הסיסמה');
      }
    };

    checkToken();
  }, []);

  const onSubmit = async (data: ResetPasswordForm) => {
    if (!tokenValid) {
      toast.error('קישור איפוס הסיסמה אינו תקין');
      return;
    }

    setLoading(true);
    try {
      const { error } = await supabase.auth.updateUser({
        password: data.newPassword,
      });

      if (error) {
        console.error('Password update error:', error);
        toast.error('שגיאה בעדכון הסיסמה: ' + error.message);
        return;
      }

      toast.success('הסיסמה עודכנה בהצלחה!');
      setSuccess(true);
      reset();

      // Sign out user after successful password change and navigate to login
      setTimeout(async () => {
        await supabase.auth.signOut();
        navigate('/auth');
      }, 2000);

    } catch (error) {
      console.error('Unexpected error:', error);
      toast.error('אירעה שגיאה לא צפויה');
    } finally {
      setLoading(false);
    }
  };

  if (tokenValid === null) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center" dir="rtl">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!tokenValid) {
    return (
      <div className="min-h-screen bg-gray-50 py-8" dir="rtl">
        <div className="max-w-md mx-auto px-4">
          <Card>
            <CardHeader className="text-center">
              <CardTitle className="text-red-600">קישור לא תקין</CardTitle>
              <CardDescription>
                קישור איפוס הסיסמה אינו תקין או פג תוקפו
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button
                onClick={() => navigate('/auth')}
                className="w-full"
              >
                חזור לעמוד ההתחברות
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  if (success) {
    return (
      <div className="min-h-screen bg-gray-50 py-8" dir="rtl">
        <div className="max-w-md mx-auto px-4">
          <Card>
            <CardHeader className="text-center">
              <div className="flex justify-center mb-4">
                <CheckCircle className="h-12 w-12 text-green-600" />
              </div>
              <CardTitle className="text-green-600">הסיסמה עודכנה בהצלחה!</CardTitle>
              <CardDescription>
                הסיסמה שלך שונתה בהצלחה. אתה מועבר לעמוד ההתחברות...
              </CardDescription>
            </CardHeader>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8" dir="rtl">
      <div className="max-w-md mx-auto px-4">
        <div className="text-center mb-8">
          <div className="flex items-center justify-center mb-6">
            <div className="bg-blue-500 p-4 rounded-2xl shadow-lg">
              <Lock className="h-10 w-10 text-white" />
            </div>
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">איפוס סיסמה</h1>
          <p className="text-gray-600">הזן סיסמה חדשה לחשבון שלך</p>
        </div>

        <Card className="shadow-xl border-0 bg-white">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Lock className="h-5 w-5" />
              סיסמה חדשה
            </CardTitle>
            <CardDescription>
              הזן את הסיסמה החדשה שלך
              {userInfo && (
                <span className="block mt-2 text-green-600">
                  ✓ מחובר כ{userInfo.role === 'contractor' ? 'קבלן' : 'דייר'}: {userInfo.email}
                </span>
              )}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
              {/* New Password */}
              <div className="space-y-2">
                <Label htmlFor="newPassword">סיסמה חדשה</Label>
                <div className="relative">
                  <Input
                    id="newPassword"
                    type={showNewPassword ? 'text' : 'password'}
                    placeholder="הזן סיסמה חדשה (לפחות 6 תווים)"
                    {...register('newPassword')}
                    className={errors.newPassword ? 'border-red-500' : ''}
                    dir="rtl"
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="absolute left-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                    onClick={() => setShowNewPassword(!showNewPassword)}
                  >
                    {showNewPassword ? (
                      <EyeOff className="h-4 w-4 text-gray-400" />
                    ) : (
                      <Eye className="h-4 w-4 text-gray-400" />
                    )}
                  </Button>
                </div>
                {errors.newPassword && (
                  <p className="text-sm text-red-600">{errors.newPassword.message}</p>
                )}
              </div>

              {/* Confirm Password */}
              <div className="space-y-2">
                <Label htmlFor="confirmPassword">אמת סיסמה חדשה</Label>
                <div className="relative">
                  <Input
                    id="confirmPassword"
                    type={showConfirmPassword ? 'text' : 'password'}
                    placeholder="הזן שוב את הסיסמה החדשה"
                    {...register('confirmPassword')}
                    className={errors.confirmPassword ? 'border-red-500' : ''}
                    dir="rtl"
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="absolute left-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  >
                    {showConfirmPassword ? (
                      <EyeOff className="h-4 w-4 text-gray-400" />
                    ) : (
                      <Eye className="h-4 w-4 text-gray-400" />
                    )}
                  </Button>
                </div>
                {errors.confirmPassword && (
                  <p className="text-sm text-red-600">{errors.confirmPassword.message}</p>
                )}
              </div>

              {/* Security Notice */}
              <Alert>
                <AlertDescription>
                  <strong>לידיעה:</strong> לאחר שינוי הסיסמה, תתנתק אוטומטית מהמערכת ותועבר לעמוד ההתחברות.
                  {userInfo && (
                    <span className="block mt-2">
                      אתה מחובר כ{userInfo.role === 'contractor' ? 'קבלן' : 'דייר'} -
                      {userInfo.email && ` ${userInfo.email}`}
                    </span>
                  )}
                </AlertDescription>
              </Alert>

              {/* Submit Button */}
              <Button
                type="submit"
                disabled={loading}
                className="w-full h-12 bg-blue-500 hover:bg-blue-600 text-white font-medium rounded-lg"
              >
                {loading ? 'מעדכן סיסמה...' : 'עדכן סיסמה'}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default ResetPassword;
