
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';
import { PasswordField } from './PasswordField';

const changePasswordSchema = z.object({
  newPassword: z.string().min(6, 'הסיסמה חייבת להכיל לפחות 6 תווים'),
  confirmPassword: z.string().min(1, 'נדרש לאמת את הסיסמה החדשה'),
}).refine((data) => data.newPassword === data.confirmPassword, {
  message: 'הסיסמאות אינן תואמות',
  path: ['confirmPassword'],
});

type ChangePasswordForm = z.infer<typeof changePasswordSchema>;

interface ChangePasswordFormProps {
  onSuccess: () => void;
}

export const ChangePasswordForm = ({ onSuccess }: ChangePasswordFormProps) => {
  const [loading, setLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<ChangePasswordForm>({
    resolver: zodResolver(changePasswordSchema),
  });

  const onSubmit = async (data: ChangePasswordForm) => {
    setLoading(true);
    try {
      const { error } = await supabase.auth.updateUser({
        password: data.newPassword,
      });

      if (error) {
        console.error('Password update error:', error);
        toast.error('שגיאה בעדכון הסיסמה: ' + error.message);
        setLoading(false);
        return;
      }

      toast.success('הסיסמה עודכנה בהצלחה!');
      reset();
      
      setTimeout(() => {
        onSuccess();
      }, 1500);

    } catch (error) {
      console.error('Unexpected error:', error);
      toast.error('אירעה שגיאה לא צפויה');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <PasswordField
        id="newPassword"
        label="סיסמה חדשה"
        placeholder="הזן סיסמה חדשה (לפחות 6 תווים)"
        register={register('newPassword')}
        error={errors.newPassword?.message}
      />

      <PasswordField
        id="confirmPassword"
        label="אימות סיסמה חדשה"
        placeholder="הזן שוב את הסיסמה החדשה"
        register={register('confirmPassword')}
        error={errors.confirmPassword?.message}
      />

      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <p className="text-sm text-blue-800">
          <strong>לידיעה:</strong> לאחר עדכון הסיסמה, תחזור אוטומטית לעמוד ההגדרות.
        </p>
      </div>

      <div className="flex flex-col sm:flex-row gap-3 pt-4">
        <Button
          type="submit"
          disabled={loading}
          className="w-full sm:w-auto"
        >
          {loading ? 'מעדכן סיסמה...' : 'עדכן סיסמה'}
        </Button>
      </div>
    </form>
  );
};
