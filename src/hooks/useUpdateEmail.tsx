import { useMutation } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

interface UpdateEmailData {
  email: string;
}

export const useUpdateEmail = () => {
  return useMutation({
    mutationFn: async ({ email }: UpdateEmailData) => {
      const { data, error } = await supabase.auth.updateUser({
        email: email
      });
      
      if (error) {
        throw error;
      }
      
      return data;
    },
    onSuccess: () => {
      toast.success('בקשת שינוי אימייל נשלחה בהצלחה', {
        description: 'בדוק את תיבת המייל החדשה ואשר את השינוי'
      });
    },
    onError: (error: any) => {
      console.error('Email update error:', error);
      
      let errorMessage = 'שגיאה בשינוי האימייל';
      
      if (error?.message?.includes('email_address_invalid')) {
        errorMessage = 'כתובת האימייל אינה תקינה';
      } else if (error?.message?.includes('email_change_token_not_found')) {
        errorMessage = 'לא נמצא אסימון לשינוי אימייל';
      } else if (error?.message?.includes('same_email')) {
        errorMessage = 'האימייל החדש זהה לקיים';
      }
      
      toast.error(errorMessage);
    },
  });
};