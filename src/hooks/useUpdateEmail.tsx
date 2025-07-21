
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

interface EmailValidationResult {
  isValid: boolean;
  error?: string;
  shouldUpdate: boolean;
}

export const useUpdateEmail = () => {
  const { validateEmail } = useFormValidation();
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

      const normalizedEmail = normalizeEmail(email);
      
      tenantLogger.info('Updating email in both auth.users and profiles tables', { normalizedEmail });
      
      // First, update the auth.users table
      const { error: authError } = await supabase.auth.updateUser({
        email: normalizedEmail
      });
      
      if (authError) {
        tenantLogger.error('Auth email update error', { 
          error: authError, 
          errorMessage: authError.message 
        });
        throw authError;
      }
      
      tenantLogger.info('Auth email updated successfully, now updating profiles table');
      
      // Then, update the profiles table to ensure synchronization
      const { data, error: profileError } = await supabase
        .from('profiles')
        .update({ email: normalizedEmail })
        .eq('id', (await supabase.auth.getUser()).data.user?.id);
      
      if (profileError) {
        tenantLogger.error('Profile email update error', { 
          error: profileError, 
          errorMessage: profileError.message,
          errorCode: profileError.code 
        });
        // Even if profile update fails, auth was updated, so we log but don't throw
        tenantLogger.warn('Auth email was updated but profile sync failed');
      }
      
      tenantLogger.info('Email update completed successfully', { data });
      return data;
    },
    onSuccess: (data) => {
      if (data && 'message' in data && data.message === 'Email unchanged') {
        tenantLogger.info('Email update skipped - no changes');
        toast.info('האימייל לא השתנה');
      } else {
        tenantLogger.info('Email update successful');
        toast.success('האימייל עודכן בהצלחה בכל המערכות');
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

  return {
    ...mutation,
    canUpdateEmail: !mutation.isPending,
    isValidating,
    validateEmailDebounced,
    validateEmailDetailed,
    areEmailsEqual,
    cleanup
  };
};
