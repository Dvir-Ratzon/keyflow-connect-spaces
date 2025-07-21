
import { useMutation } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { useState, useCallback, useRef } from 'react';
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

interface EmailValidationResult {
  isValid: boolean;
  error?: string;
  shouldUpdate: boolean;
}

export const useUpdateEmail = () => {
  const { validateEmail } = useFormValidation();
  const [rateLimitState, setRateLimitState] = useState<RateLimitState>({
    isLimited: false,
    waitTime: 0,
    endTime: 0
  });
  
  const [isValidating, setIsValidating] = useState(false);
  const [lastValidatedEmail, setLastValidatedEmail] = useState<string>('');
  const debounceTimerRef = useRef<NodeJS.Timeout>();

  // Enhanced email comparison with better normalization
  const normalizeEmail = (email: string): string => {
    return email.trim().toLowerCase().replace(/\s+/g, '');
  };

  const areEmailsEqual = (email1: string, email2: string): boolean => {
    const normalized1 = normalizeEmail(email1);
    const normalized2 = normalizeEmail(email2);
    return normalized1 === normalized2;
  };

  // Enhanced email validation with detailed checking
  const validateEmailDetailed = useCallback((email: string, currentEmail?: string): EmailValidationResult => {
    tenantLogger.debug('Validating email', { email, currentEmail, normalized: normalizeEmail(email) });
    
    const trimmedEmail = email.trim();
    
    if (!trimmedEmail) {
      return { isValid: false, error: 'כתובת האימייל נדרשת', shouldUpdate: false };
    }

    if (!validateEmail(trimmedEmail)) {
      return { isValid: false, error: 'כתובת האימייל אינה תקינה', shouldUpdate: false };
    }

    if (currentEmail && areEmailsEqual(trimmedEmail, currentEmail)) {
      return { isValid: true, error: 'האימייל זהה לקיים', shouldUpdate: false };
    }

    // Additional validation for suspicious patterns
    if (trimmedEmail.length < 5) {
      return { isValid: false, error: 'כתובת האימייל קצרה מדי', shouldUpdate: false };
    }

    if (!trimmedEmail.includes('@') || !trimmedEmail.includes('.')) {
      return { isValid: false, error: 'כתובת האימייל אינה תקינה', shouldUpdate: false };
    }

    return { isValid: true, shouldUpdate: true };
  }, [validateEmail]);

  const extractWaitTime = (errorMessage: string): number => {
    const match = errorMessage.match(/(\d+)\s*seconds?/);
    return match ? parseInt(match[1]) : 45; // Default to 45 seconds based on the logs
  };

  const handleRateLimit = useCallback((waitTime: number) => {
    const endTime = Date.now() + (waitTime * 1000);
    setRateLimitState({
      isLimited: true,
      waitTime,
      endTime
    });

    tenantLogger.warn('Rate limit applied', { waitTime, endTime });

    const interval = setInterval(() => {
      const remaining = Math.max(0, Math.ceil((endTime - Date.now()) / 1000));
      if (remaining <= 0) {
        setRateLimitState({
          isLimited: false,
          waitTime: 0,
          endTime: 0
        });
        clearInterval(interval);
        tenantLogger.info('Rate limit cleared');
      } else {
        setRateLimitState(prev => ({
          ...prev,
          waitTime: remaining
        }));
      }
    }, 1000);

    return interval;
  }, []);

  // Debounced validation for real-time feedback
  const validateEmailDebounced = useCallback((email: string, currentEmail?: string, callback?: (result: EmailValidationResult) => void) => {
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
    }

    setIsValidating(true);
    
    debounceTimerRef.current = setTimeout(() => {
      const result = validateEmailDetailed(email, currentEmail);
      setLastValidatedEmail(email);
      setIsValidating(false);
      callback?.(result);
    }, 500);
  }, [validateEmailDetailed]);

  const mutation = useMutation({
    mutationFn: async ({ email, currentEmail }: UpdateEmailData) => {
      tenantLogger.info('Starting email update process', { 
        newEmail: normalizeEmail(email), 
        currentEmail: currentEmail ? normalizeEmail(currentEmail) : undefined,
        hasCurrentEmail: !!currentEmail 
      });

      // Pre-validation with enhanced checks
      const validation = validateEmailDetailed(email, currentEmail);
      
      if (!validation.isValid) {
        tenantLogger.warn('Email validation failed', { email, error: validation.error });
        throw new Error(validation.error || 'האימייל אינו תקין');
      }

      if (!validation.shouldUpdate) {
        tenantLogger.info('Email unchanged, skipping update', { email, currentEmail });
        return { message: 'Email unchanged' };
      }

      // Rate limiting check
      if (rateLimitState.isLimited) {
        const errorMsg = `נא להמתין ${rateLimitState.waitTime} שניות נוספות לפני שינוי האימייל`;
        tenantLogger.warn('Rate limited', { waitTime: rateLimitState.waitTime });
        throw new Error(errorMsg);
      }

      // Prevent duplicate requests
      if (lastValidatedEmail && areEmailsEqual(email, lastValidatedEmail)) {
        tenantLogger.debug('Using cached validation result');
      }

      const normalizedEmail = normalizeEmail(email);
      
      tenantLogger.info('Sending email update request to Supabase', { normalizedEmail });
      
      const { data, error } = await supabase.auth.updateUser({
        email: normalizedEmail
      });
      
      if (error) {
        tenantLogger.error('Supabase email update error', { 
          error, 
          errorMessage: error.message,
          errorCode: error.status 
        });
        throw error;
      }
      
      tenantLogger.info('Email update request successful', { data: !!data });
      return data;
    },
    onSuccess: (data) => {
      if (data && 'message' in data && data.message === 'Email unchanged') {
        tenantLogger.info('Email update skipped - no changes');
        toast.info('האימייל לא השתנה');
      } else {
        tenantLogger.info('Email update successful');
        toast.success('בקשת שינוי אימייל נשלחה בהצלחה', {
          description: 'בדוק את תיבת המייל החדשה ואשר את השינוי',
          duration: 5000
        });
      }
    },
    onError: (error: any) => {
      tenantLogger.error('Email update error', { 
        error, 
        message: error?.message,
        status: error?.status 
      });
      
      let errorMessage = 'שגיאה בשינוי האימייל';
      let shouldShowRateLimit = false;
      
      if (error?.message?.includes('over_email_send_rate_limit') || 
          error?.message?.includes('rate_limit') || 
          error?.message?.includes('seconds')) {
        const waitTime = extractWaitTime(error.message);
        handleRateLimit(waitTime);
        errorMessage = `יותר מדי בקשות שינוי אימייל. נא להמתין ${waitTime} שניות ולנסות שוב`;
        shouldShowRateLimit = true;
      } else if (error?.message?.includes('email_address_invalid')) {
        errorMessage = 'כתובת האימייל אינה תקינה. בדוק את הפורמט ונסה שוב';
      } else if (error?.message?.includes('same_email') || error?.message?.includes('Same email')) {
        errorMessage = 'האימייל החדש זהה לקיים';
      } else if (error?.message?.includes('email_change_token_not_found')) {
        errorMessage = 'לא נמצא אסימון לשינוי אימייל. נסה שוב';
      } else if (error?.status === 429) {
        const waitTime = 45; // Default wait time for 429 errors
        handleRateLimit(waitTime);
        errorMessage = `יותר מדי בקשות. נא להמתין ${waitTime} שניות ולנסות שוב`;
        shouldShowRateLimit = true;
      } else {
        errorMessage = error?.message ? `שגיאה: ${error.message}` : 'שגיאה לא ידועה בשינוי האימייל';
      }
      
      toast.error(errorMessage, {
        duration: shouldShowRateLimit ? 8000 : 4000
      });
    },
  });

  // Cleanup on unmount
  const cleanup = useCallback(() => {
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
    }
  }, []);

  return {
    ...mutation,
    rateLimitState,
    canUpdateEmail: !rateLimitState.isLimited && !mutation.isPending,
    isValidating,
    validateEmailDebounced,
    validateEmailDetailed,
    areEmailsEqual,
    cleanup
  };
};
