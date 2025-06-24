import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Lock, Eye, EyeOff, XCircle } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';

const schema = z.object({
  newPassword: z.string().min(6, 'הסיסמה חייבת להכיל לפחות 6 תווים'),
  confirmPassword: z.string(),
}).refine((data) => data.newPassword === data.confirmPassword, {
  message: 'הסיסמאות אינן תואמות',
  path: ['confirmPassword'],
});

type FormData = z.infer<typeof schema>;

export default function ResetPassword() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isValidToken, setIsValidToken] = useState<boolean | null>(null);
  const [checkingToken, setCheckingToken] = useState(true);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  useEffect(() => {
    const checkResetToken = async () => {
      setCheckingToken(true);

      // בדיקה אם יש טוקן ב-URL
      const hashParams = new URLSearchParams(window.location.hash.substring(1));
      const accessToken = hashParams.get('access_token');
      const type = hashParams.get('type');

      console.log('Reset Password - URL params:', { accessToken, type });

      if (!accessToken || type !== 'recovery') {
        setIsValidToken(false);
        setCheckingToken(false);
        return;
      }

      try {
        // התנתקות מכל משתמש קיים
        await supabase.auth.signOut();

        // הגדרת הסשן עם הטוקן החדש
        const { data, error } = await supabase.auth.setSession({
          access_token: accessToken,
          refresh_token: hashParams.get('refresh_token') || '',
        });

        if (error || !data.session) {
          console.error('Failed to set session:', error);
          setIsValidToken(false);
        } else {
          console.log('Session set successfully');
          setIsValidToken(true);
        }
      } catch (err) {
        console.error('Error in checkResetToken:', err);
        setIsValidToken(false);
      } finally {
        setCheckingToken(false);
      }
    };

    checkResetToken();
  }, []);

  const onSubmit = async (data: FormData) => {
    setLoading(true);
    try {
      const { error } = await supabase.auth.updateUser({
        password: data.newPassword,
      });

      if (error) {
        toast.error('שגיאה בעדכון הסיסמה: ' + error.message);
      } else {
        toast.success('הסיסמה עודכנה בהצלחה!');

        // התנתקות והפניה לעמוד ההתחברות
        await supabase.auth.signOut();
        setTimeout(() => {
          navigate('/auth');
        }, 2000);
      }
    } catch (err) {
      toast.error('שגיאה בעדכון הסיסמה');
    } finally {
      setLoading(false);
    }
  };

  if (checkingToken) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center" dir="rtl">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">בודק קישור...</p>
        </div>
      </div>
    );
  }

  if (isValidToken === false) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center py-12 px-4" dir="rtl">
        <Card className="max-w-md w-full">
          <CardHeader className="text-center">
            <div className="mx-auto bg-red-100 rounded-full p-3 w-fit mb-4">
              <XCircle className="h-8 w-8 text-red-600" />
            </div>
            <CardTitle className="text-2xl text-red-600">קישור לא תקין</CardTitle>
            <CardDescription>
              קישור איפוס הסיסמה אינו תקין או פג תוקפו.
              אנא בקש קישור חדש.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Button
              onClick={() => navigate('/forgot-password')}
              className="w-full"
            >
              בקש קישור חדש
            </Button>
            <Button
              onClick={() => navigate('/auth')}
              variant="outline"
              className="w-full"
            >
              חזור להתחברות
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center py-12 px-4" dir="rtl">
      <Card className="max-w-md w-full">
        <CardHeader className="text-center">
          <div className="mx-auto bg-blue-100 rounded-full p-3 w-fit mb-4">
            <Lock className="h-8 w-8 text-blue-600" />
          </div>
          <CardTitle className="text-2xl">איפוס סיסמה</CardTitle>
          <CardDescription>
            הזן סיסמה חדשה לחשבון שלך
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="newPassword">סיסמה חדשה</Label>
              <div className="relative">
                <Input
                  id="newPassword"
                  type={showNewPassword ? 'text' : 'password'}
                  placeholder="לפחות 6 תווים"
                  {...register('newPassword')}
                  className={errors.newPassword ? 'border-red-500 pl-10' : 'pl-10'}
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="absolute left-0 top-0 h-full px-3"
                  onClick={() => setShowNewPassword(!showNewPassword)}
                >
                  {showNewPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </Button>
              </div>
              {errors.newPassword && (
                <p className="text-sm text-red-600">{errors.newPassword.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="confirmPassword">אימות סיסמה</Label>
              <div className="relative">
                <Input
                  id="confirmPassword"
                  type={showConfirmPassword ? 'text' : 'password'}
                  placeholder="הזן שוב את הסיסמה"
                  {...register('confirmPassword')}
                  className={errors.confirmPassword ? 'border-red-500 pl-10' : 'pl-10'}
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="absolute left-0 top-0 h-full px-3"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                >
                  {showConfirmPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </Button>
              </div>
              {errors.confirmPassword && (
                <p className="text-sm text-red-600">{errors.confirmPassword.message}</p>
              )}
            </div>

            <Alert>
              <AlertDescription>
                לאחר עדכון הסיסמה תועבר אוטומטית לעמוד ההתחברות
              </AlertDescription>
            </Alert>

            <Button
              type="submit"
              disabled={loading}
              className="w-full"
            >
              {loading ? 'מעדכן סיסמה...' : 'עדכן סיסמה'}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
id = "confirmPassword"
type = { showConfirmPassword? 'text': 'password' }
placeholder = "הזן שוב את הסיסמה החדשה"
{...register('confirmPassword') }
className = { errors.confirmPassword ? 'border-red-500' : '' }
dir = "rtl"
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
  </div >
{
  errors.confirmPassword && (
    <p className="text-sm text-red-600">{errors.confirmPassword.message}</p>
  )
}
</div >

  {/* Security Notice */ }
  < Alert >
  <AlertDescription>
    <strong>לידיעה:</strong> לאחר שינוי הסיסמה, תתנתק אוטומטית מהמערכת ותועבר לעמוד ההתחברות.
    {userInfo && (
      <span className="block mt-2">
        אתה מחובר כ{userInfo.role === 'contractor' ? 'קבלן' : 'דייר'} -
        {userInfo.email && ` ${userInfo.email}`}
      </span>
    )}
  </AlertDescription>
</Alert >

  {/* Submit Button */ }
  < Button
type = "submit"
disabled = { loading }
className = "w-full h-12 bg-blue-500 hover:bg-blue-600 text-white font-medium rounded-lg"
  >
  { loading? 'מעדכן סיסמה...': 'עדכן סיסמה' }
</Button >
          </form >
        </CardContent >
      </Card >
    </div >
  </div >
);
};

export default ResetPassword;
