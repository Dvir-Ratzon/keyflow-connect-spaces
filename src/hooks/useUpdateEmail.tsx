
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { useState, useCallback, useRef } from 'react';
import { useFormValidation } from '@/hooks/validation/useFormValidation';
import { tenantLogger } from '@/utils/logger';

// Email validation regex
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

interface UpdateEmailData {
  email: string;
  currentEmail?: string;
}

interface EmailValidationResult {
  isValid: boolean;
  error?: string;
  shouldUpdate: boolean;
}

export const useUpdateEmail = () => {
  const { validateEmail } = useFormValidation();
  const queryClient = useQueryClient();
  const [isValidating, setIsValidating] = useState(false);
  const [lastValidatedEmail, setLastValidatedEmail] = useState<string>('');
  const debounceTimerRef = useRef<NodeJS.Timeout>();
  
  // Rate limiting state
  const [lastEmailSent, setLastEmailSent] = useState<number | null>(null);
  const [timeRemaining, setTimeRemaining] = useState<number>(0);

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

  // Check rate limiting
  const canSendEmail = useCallback(() => {
    if (!lastEmailSent) return true;
    
    const now = Date.now();
    const timeSinceLastEmail = now - lastEmailSent;
    const oneMinute = 60 * 1000; // 1 minute in milliseconds
    
    return timeSinceLastEmail >= oneMinute;
  }, [lastEmailSent]);

  // Get remaining time for rate limiting
  const getRemainingTime = useCallback(() => {
    if (!lastEmailSent) return 0;
    
    const now = Date.now();
    const timeSinceLastEmail = now - lastEmailSent;
    const oneMinute = 60 * 1000;
    
    return Math.max(0, Math.ceil((oneMinute - timeSinceLastEmail) / 1000));
  }, [lastEmailSent]);

  // Update timer every second when rate limited
  const updateTimer = useCallback(() => {
    const remaining = getRemainingTime();
    setTimeRemaining(remaining);
    
    if (remaining > 0) {
      setTimeout(updateTimer, 1000);
    }
  }, [getRemainingTime]);

  const mutation = useMutation({
    mutationFn: async ({ email, currentEmail }: UpdateEmailData) => {
      tenantLogger.info('Starting email update process with Supabase Auth', { 
        newEmail: normalizeEmail(email), 
        currentEmail: currentEmail ? normalizeEmail(currentEmail) : undefined,
        hasCurrentEmail: !!currentEmail 
      });

      // Check rate limiting
      if (!canSendEmail()) {
        const remaining = getRemainingTime();
        throw new Error(`אנא המתן ${remaining} שניות לפני שליחת מייל נוסף`);
      }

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

      const normalizedEmail = normalizeEmail(email);
      
      tenantLogger.info('Updating email with Supabase Auth', { normalizedEmail });
      
      try {
        // Update rate limiting
        const now = Date.now();
        setLastEmailSent(now);
        updateTimer();

        // Get current user
        const { data: { user }, error: userError } = await supabase.auth.getUser();
        if (userError || !user) {
          throw new Error('User not authenticated');
        }

        // First, update the email_pending in profiles table
        const { error: profileError } = await supabase
          .from('profiles')
          .update({ 
            email_pending: normalizedEmail,
            updated_at: new Date().toISOString()
          })
          .eq('id', user.id);
        
        if (profileError) {
          tenantLogger.error('Profile pending email update error', { 
            error: profileError, 
            errorMessage: profileError.message,
            errorCode: profileError.code 
          });
          throw profileError;
        }

        // Generate confirmation URL for redirect after email confirmation
        const redirectUrl = `${window.location.origin}/tenant/settings`;

        // Use Supabase Auth built-in email update with confirmation
        const { error: authError } = await supabase.auth.updateUser({
          email: normalizedEmail
        }, {
          emailRedirectTo: redirectUrl
        });
        
        if (authError) {
          tenantLogger.error('Supabase Auth email update error', { 
            error: authError, 
            errorMessage: authError.message,
            errorCode: authError.code 
          });
          throw new Error(authError.message || 'שגיאה בעדכון האימייל');
        }
        
        tenantLogger.info('Email confirmation sent successfully via Supabase Auth');
        return { message: 'Email confirmation sent via Supabase Auth', requiresConfirmation: true };

      } catch (error: any) {
        tenantLogger.error('Email update process failed', { error, message: error.message });
        throw error;
      }
    },
    onSuccess: (data) => {
      if (data && 'message' in data && data.message === 'Email unchanged') {
        tenantLogger.info('Email update skipped - no changes');
        toast.info('האימייל לא השתנה');
      } else if (data && 'requiresConfirmation' in data && data.requiresConfirmation) {
        tenantLogger.info('Email confirmation sent via Supabase Auth');
        toast.success('נשלח מייל אישור לכתובת החדשה. יש לאשר את השינוי כדי להשלים את העדכון.', {
          duration: 6000
        });
        // Invalidate queries to refresh the pending email status
        queryClient.invalidateQueries({ queryKey: ['profile'] });
        queryClient.invalidateQueries({ queryKey: ['fresh-profile'] });
      } else {
        tenantLogger.info('Email update successful');
        toast.success('האימייל עודכן בהצלחה');
        // Invalidate queries to refresh the updated email
        queryClient.invalidateQueries({ queryKey: ['profile'] });
        queryClient.invalidateQueries({ queryKey: ['fresh-profile'] });
      }
    },
    onError: (error: any) => {
      tenantLogger.error('Email update error', { 
        error, 
        message: error?.message,
        code: error?.code 
      });
      
      let errorMessage = 'שגיאה בעדכון האימייל';
      
      if (error?.message?.includes('duplicate key') || error?.message?.includes('unique constraint')) {
        errorMessage = 'כתובת האימייל כבר קיימת במערכת';
      } else if (error?.message?.includes('invalid email')) {
        errorMessage = 'כתובת האימייל אינה תקינה';
      } else if (error?.code === 'PGRST116') {
        errorMessage = 'לא נמצא משתמש לעדכון';
      } else if (error?.message?.includes('email_address_invalid')) {
        errorMessage = 'כתובת האימייל אינה תקינה או לא זמינה';
      } else {
        errorMessage = error?.message ? `שגיאה: ${error.message}` : 'שגיאה לא ידועה בעדכון האימייל';
      }
      
      toast.error(errorMessage);
    },
  });

  // Cleanup on unmount
  const cleanup = useCallback(() => {
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
    }
  }, []);

  // Resend confirmation email mutation - now using Supabase Auth
  const resendConfirmationMutation = useMutation({
    mutationFn: async (email: string) => {
      tenantLogger.info('Resending confirmation email via Supabase Auth', { email });
      
      // Check rate limiting
      if (!canSendEmail()) {
        const remaining = getRemainingTime();
        throw new Error(`אנא המתן ${remaining} שניות לפני שליחת מייל נוסף`);
      }

      // Update rate limiting
      const now = Date.now();
      setLastEmailSent(now);
      updateTimer();

      // Generate confirmation URL for redirect after email confirmation
      const redirectUrl = `${window.location.origin}/tenant/settings`;

      // Use Supabase Auth to resend confirmation email
      const { error: authError } = await supabase.auth.updateUser({
        email: email
      }, {
        emailRedirectTo: redirectUrl
      });

      if (authError) {
        tenantLogger.error('Supabase Auth resend error', { error: authError });
        throw new Error(authError.message || 'Failed to send confirmation email via Supabase Auth');
      }

      return { message: 'Confirmation email resent via Supabase Auth' };
    },
    onSuccess: () => {
      toast.success('מייל אישור נשלח מחדש בהצלחה');
    },
    onError: (error: Error) => {
      toast.error(`שגיאה בשליחת מייל אישור: ${error.message}`);
    }
  });

  // Cancel pending email change
  const cancelPendingEmailMutation = useMutation({
    mutationFn: async () => {
      const { error } = await supabase
        .from('profiles')
        .update({ 
          email_pending: null,
          updated_at: new Date().toISOString()
        })
        .eq('id', (await supabase.auth.getUser()).data.user?.id);

      if (error) {
        throw new Error(error.message);
      }

      return { message: 'Pending email change cancelled' };
    },
    onSuccess: () => {
      toast.success('שינוי האימייל בוטל');
      // Invalidate queries to refresh the profile data
      queryClient.invalidateQueries({ queryKey: ['profile'] });
      queryClient.invalidateQueries({ queryKey: ['fresh-profile'] });
    },
    onError: (error: Error) => {
      toast.error(`שגיאה בביטול שינוי האימייל: ${error.message}`);
    }
  });

  return {
    ...mutation,
    canUpdateEmail: !mutation.isPending,
    isValidating,
    validateEmailDebounced,
    validateEmailDetailed,
    areEmailsEqual,
    resendConfirmation: resendConfirmationMutation.mutate,
    isResending: resendConfirmationMutation.isPending,
    cancelPendingEmail: cancelPendingEmailMutation.mutate,
    isCancelling: cancelPendingEmailMutation.isPending,
    cleanup,
    
    // Rate limiting
    canSendEmail: canSendEmail(),
    timeRemaining,
  };
};
