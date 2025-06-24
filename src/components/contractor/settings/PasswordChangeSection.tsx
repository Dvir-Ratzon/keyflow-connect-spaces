
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Lock, Eye, EyeOff } from 'lucide-react';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';

const passwordSchema = z.object({
  newPassword: z.string().min(6, 'הסיסמה חייבת להכיל לפחות 6 תווים'),
  confirmPassword: z.string().min(1, 'נדרש לאמת את הסיסמה החדשה'),
}).refine((data) => data.newPassword === data.confirmPassword, {
  message: 'הסיסמאות אינן תואמות',
  path: ['confirmPassword'],
});

type PasswordForm = z.infer<typeof passwordSchema>;

export const PasswordChangeSection = () => {
  const [passwordLoading, setPasswordLoading] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const {
    register: registerPassword,
    handleSubmit: handlePasswordSubmit,
    formState: { errors: passwordErrors },
    reset: resetPasswordForm,
  } = useForm<PasswordForm>({
    resolver: zodResolver(passwordSchema),
  });

  const onSubmitPassword = async (data: PasswordForm) => {
    setPasswordLoading(true);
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
      resetPasswordForm();
      
    } catch (error) {
      console.error('Unexpected error:', error);
      toast.error('אירעה שגיאה לא צפויה');
    } finally {
      setPasswordLoading(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Lock className="h-5 w-5" />
          שינוי סיסמה
        </CardTitle>
        <CardDescription>עדכן את סיסמת החשבון שלך</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handlePasswordSubmit(onSubmitPassword)} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="newPassword">סיסמה חדשה</Label>
            <div className="relative">
              <Input
                id="newPassword"
                type={showNewPassword ? 'text' : 'password'}
                placeholder="הזן סיסמה חדשה (לפחות 6 תווים)"
                {...registerPassword('newPassword')}
                className={passwordErrors.newPassword ? 'border-red-500' : ''}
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
            {passwordErrors.newPassword && (
              <p className="text-sm text-red-600">{passwordErrors.newPassword.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="confirmPassword">אמת סיסמה חדשה</Label>
            <div className="relative">
              <Input
                id="confirmPassword"
                type={showConfirmPassword ? 'text' : 'password'}
                placeholder="הזן שוב את הסיסמה החדשה"
                {...registerPassword('confirmPassword')}
                className={passwordErrors.confirmPassword ? 'border-red-500' : ''}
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
            {passwordErrors.confirmPassword && (
              <p className="text-sm text-red-600">{passwordErrors.confirmPassword.message}</p>
            )}
          </div>

          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <p className="text-sm text-blue-800">
              <strong>לידיעה:</strong> לאחר עדכון הסיסמה, תישאר מחובר למערכת.
            </p>
          </div>

          <Button
            type="submit"
            disabled={passwordLoading}
            className="w-full md:w-auto"
          >
            {passwordLoading ? 'מעדכן סיסמה...' : 'עדכן סיסמה'}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
};
