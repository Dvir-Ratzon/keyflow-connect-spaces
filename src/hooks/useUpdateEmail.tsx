
import { useMutation } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { useState, useCallback } from 'react';

interface UpdateEmailData {
  email: string;
}

interface RateLimitState {
  isLimited: boolean;
  waitTime: number;
  endTime: number;
}

export const useUpdateEmail = () => {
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

    // Start countdown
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
    mutationFn: async ({ email }: UpdateEmailData) => {
      if (rateLimitState.isLimited) {
        throw new Error(`נא להמתין ${rateLimitState.waitTime} שניות נוספות`);
      }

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
      
      if (error?.message?.includes('rate_limit') || error?.message?.includes('seconds')) {
        const waitTime = extractWaitTime(error.message);
        handleRateLimit(waitTime);
        errorMessage = `יותר מדי בקשות. נא להמתין ${waitTime} שניות ולנסות שוב`;
      } else if (error?.message?.includes('email_address_invalid')) {
        errorMessage = 'כתובת האימייל אינה תקינה';
      } else if (error?.message?.includes('email_change_token_not_found')) {
        errorMessage = 'לא נמצא אסימון לשינוי אימייל';
      } else if (error?.message?.includes('same_email')) {
        errorMessage = 'האימייל החדש זהה לקיים';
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
