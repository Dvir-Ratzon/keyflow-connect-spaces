import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

const emailSchema = z.object({
  email: z.string().email('אנא הזן כתובת מייל תקינה'),
});

const resetSchema = z.object({
  newPassword: z.string().min(6, 'הסיסמה חייבת להכיל לפחות 6 תווים'),
  confirmPassword: z.string().min(1, 'נדרש לאמת את הסיסמה'),
}).refine((data) => data.newPassword === data.confirmPassword, {
  message: 'הסיסמאות אינן תואמות',
  path: ['confirmPassword'],
});

export default function ResetPassword() {
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const hashParams = new URLSearchParams(window.location.hash.substring(1));
    const token = hashParams.get('access_token');
    if (token) {
      supabase.auth.signOut(); // Force sign out so the user always sees the reset form
      setAccessToken(token);
    }
  }, []);

  // טופס בקשת איפוס סיסמה
  const {
    register: registerEmail,
    handleSubmit: handleEmailSubmit,
    formState: { errors: emailErrors },
  } = useForm<{ email: string }>({
    resolver: zodResolver(emailSchema),
  });

  const onSubmitEmail = async ({ email }: { email: string }) => {
    setLoading(true);
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: window.location.origin + '/reset-password',
      });
      if (error) {
        toast.error(error.message);
      } else {
        toast.success('נשלח לך קישור לאיפוס סיסמה במייל');
      }
    } catch (err) {
      toast.error('שגיאה בשליחת הקישור');
    } finally {
      setLoading(false);
    }
  };

  // טופס עדכון סיסמה
  const {
    register: registerReset,
    handleSubmit: handleResetSubmit,
    formState: { errors: resetErrors },
    reset,
  } = useForm<{
    newPassword: string;
    confirmPassword: string;
  }>({
    resolver: zodResolver(resetSchema),
  });

  const onSubmitReset = async (data: { newPassword: string; confirmPassword: string; }) => {
    setLoading(true);
    try {
      const { error } = await supabase.auth.updateUser({ password: data.newPassword });
      if (error) toast.error(error.message);
      else {
        toast.success('הסיסמה עודכנה בהצלחה');
        reset();
      }
    } catch (err) {
      toast.error('שגיאה בעדכון הסיסמה');
    } finally {
      setLoading(false);
    }
  };

  // מציגים טופס לאיפוס או טופס בקשת קישור
  if (accessToken) {
    // טופס איפוס סיסמה
    return (
      <div dir="rtl" className="p-4 max-w-md mx-auto">
        <h1 className="text-2xl mb-4">איפוס סיסמה</h1>
        <form onSubmit={handleResetSubmit(onSubmitReset)} className="space-y-4">
          <div>
            <Label>סיסמה חדשה</Label>
            <Input type="password" {...registerReset('newPassword')} />
            {resetErrors.newPassword && (
              <p className="text-red-600 text-sm">{resetErrors.newPassword.message}</p>
            )}
          </div>
          <div>
            <Label>אימות סיסמה</Label>
            <Input type="password" {...registerReset('confirmPassword')} />
            {resetErrors.confirmPassword && (
              <p className="text-red-600 text-sm">{resetErrors.confirmPassword.message}</p>
            )}
          </div>
          <Button className="w-full" disabled={loading}>
            {loading ? 'מעדכן...' : 'אפס סיסמה'}
          </Button>
        </form>
      </div>
    );
  }

  // טופס בקשת קישור איפוס
  return (
    <div dir="rtl" className="p-4 max-w-md mx-auto">
      <h1 className="text-2xl mb-4">שכחתי סיסמה</h1>
      <form onSubmit={handleEmailSubmit(onSubmitEmail)} className="space-y-4">
        <div>
          <Label>כתובת אימייל</Label>
          <Input type="email" {...registerEmail('email')} />
          {emailErrors.email && (
            <p className="text-red-600 text-sm">{emailErrors.email.message}</p>
          )}
        </div>
        <Button className="w-full" disabled={loading}>
          {loading ? 'שולח...' : 'שלח קישור לאיפוס'}
        </Button>
      </form>
    </div>
  );
}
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
</div >
      </div >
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
