
import { useMutation } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { useState, useCallback } from 'react';
import { useFormValidation } from '@/hooks/validation/useFormValidation';
import { tenantLogger } from '@/utils/logger';

interface UpdateEmailData {
  email: string;
  currentEmail?: string;
}

interface RateLimitState {
  isLimited: boolean;
  waitTime: number;
  endTime: number;
}

export const useUpdateEmail = () => {
  const { validateEmail } = useFormValidation();
  const [rateLimitState, setRateLimitState] = useState<RateLimitState>({
    isLimited: false,
    waitTime: 0,
    endTime: 0
  });

  const extractWaitTime = (errorMessage: string): number => {
    const match = errorMessage.match(/(\d+)\s*seconds?/);
    return match ? parseInt(match[1]) : 60;
  };

  const handleRateLimit = useCallback((waitTime: number) => {
    const endTime = Date.now() + (waitTime * 1000);
    setRateLimitState({
      isLimited: true,
      waitTime,
      endTime
    });

    const interval = setInterval(() => {
      const remaining = Math.max(0, Math.ceil((endTime - Date.now()) / 1000));
      if (remaining <= 0) {
        setRateLimitState({
          isLimited: false,
          waitTime: 0,
          endTime: 0
        });
        clearInterval(interval);
      } else {
        setRateLimitState(prev => ({
          ...prev,
          waitTime: remaining
        }));
      }
    }, 1000);

    return interval;
  }, []);

  const mutation = useMutation({
    mutationFn: async ({ email, currentEmail }: UpdateEmailData) => {
      tenantLogger.info('Starting email update process', { 
        newEmail: email, 
        currentEmail,
        hasCurrentEmail: !!currentEmail 
      });

      // בדיקה אם האימייל באמת השתנה
      if (currentEmail && email.trim().toLowerCase() === currentEmail.trim().toLowerCase()) {
        tenantLogger.info('Email unchanged, skipping update');
        toast.info('האימייל לא השתנה');
        return { user: null, message: 'Email unchanged' };
      }

      // בדיקת תקינות האימייל
      if (!validateEmail(email)) {
        tenantLogger.warn('Invalid email format', { email });
        throw new Error('כתובת האימייל אינה תקינה');
      }

      // בדיקת rate limiting
      if (rateLimitState.isLimited) {
        const errorMsg = `נא להמתין ${rateLimitState.waitTime} שניות נוספות`;
        tenantLogger.warn('Rate limited', { waitTime: rateLimitState.waitTime });
        throw new Error(errorMsg);
      }

      tenantLogger.info('Sending email update request to Supabase');
      const { data, error } = await supabase.auth.updateUser({
        email: email.trim()
      });
      
      if (error) {
        tenantLogger.error('Supabase email update error', error);
        throw error;
      }
      
      tenantLogger.info('Email update request successful');
      return data;
    },
    onSuccess: (data) => {
      if (data && 'message' in data && data.message !== 'Email unchanged') {
        tenantLogger.info('Email update successful');
        toast.success('בקשת שינוי אימייל נשלחה בהצלחה', {
          description: 'בדוק את תיבת המייל החדשה ואשר את השינוי'
        });
      } else if (data && !('message' in data)) {
        tenantLogger.info('Email update successful');
        toast.success('בקשת שינוי אימייל נשלחה בהצלחה', {
          description: 'בדוק את תיבת המייל החדשה ואשר את השינוי'
        });
      }
    },
    onError: (error: any) => {
      tenantLogger.error('Email update error', error);
      
      let errorMessage = 'שגיאה בשינוי האימייל';
      
      if (error?.message?.includes('rate_limit') || error?.message?.includes('seconds')) {
        const waitTime = extractWaitTime(error.message);
        handleRateLimit(waitTime);
        errorMessage = `יותר מדי בקשות. נא להמתין ${waitTime} שניות ולנסות שוב`;
      } else if (error?.message?.includes('email_address_invalid')) {
        errorMessage = 'כתובת האימייל אינה תקינה';
      } else if (error?.message?.includes('email_change_token_not_found')) {
        errorMessage = 'לא נמצא אסימון לשינוי אימייל';
      } else if (error?.message?.includes('same_email') || error?.message?.includes('Same email')) {
        errorMessage = 'האימייל החדש זהה לקיים';
      } else if (error?.message?.includes('כתובת האימייל אינה תקינה')) {
        errorMessage = error.message;
      } else {
        errorMessage = `שגיאה: ${error?.message || 'שגיאה לא ידועה'}`;
      }
      
      toast.error(errorMessage);
    },
  });

  return {
    ...mutation,
    rateLimitState,
    canUpdateEmail: !rateLimitState.isLimited
  };
};
