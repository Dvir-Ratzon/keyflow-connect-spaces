
import { useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { authLogger } from '@/utils/logger';

interface RegistrationData {
  email: string;
  password: string;
  fullName: string;
  projectCode: string;
  unitNumber?: string;
  phone: string;
}

interface RegistrationProgress {
  step: number;
  total: number;
  message: string;
  isComplete: boolean;
}

export const useEnhancedTenantRegistration = () => {
  const [isRegistering, setIsRegistering] = useState(false);
  const [progress, setProgress] = useState<RegistrationProgress>({
    step: 0,
    total: 4,
    message: 'מתחיל תהליך רישום...',
    isComplete: false
  });

  const updateProgress = (step: number, message: string, isComplete = false) => {
    const newProgress = {
      step,
      total: 4,
      message,
      isComplete
    };
    authLogger.debug('Registration progress updated', newProgress);
    setProgress(newProgress);
  };

  const registerTenant = async (data: RegistrationData) => {
    setIsRegistering(true);
    authLogger.info('Starting enhanced tenant registration', {
      email: data.email,
      fullName: data.fullName,
      projectCode: data.projectCode,
      phone: data.phone
    });

    try {
      // Step 1: Validate project code
      updateProgress(1, 'בודק קוד פרויקט...');
      
      const { data: validationData, error: validationError } = await supabase
        .rpc('validate_project_code', { input_code: data.projectCode.toUpperCase() });

      if (validationError || !validationData || validationData.length === 0) {
        authLogger.error('Project code validation failed', validationError);
        throw new Error('קוד פרויקט לא תקין');
      }

      const projectData = validationData[0];
      authLogger.info('Project code validated successfully', {
        projectId: projectData.project_id,
        contractorId: projectData.contractor_id
      });

      // Step 2: Create user account
      updateProgress(2, 'יוצר חשבון משתמש...');
      
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email: data.email,
        password: data.password,
        options: {
          data: {
            full_name: data.fullName,
            role: 'tenant',
            phone: data.phone,
            project_code: data.projectCode.toUpperCase()
          }
        }
      });

      if (authError) {
        authLogger.error('User creation failed', authError);
        throw new Error(authError.message);
      }

      if (!authData.user) {
        authLogger.error('No user data returned from auth signup');
        throw new Error('שגיאה ביצירת החשבון');
      }

      authLogger.info('User account created successfully', { userId: authData.user.id });

      // Step 3: Create profile
      updateProgress(3, 'יוצר פרופיל משתמש...');
      
      const { error: profileError } = await supabase
        .from('profiles')
        .insert({
          id: authData.user.id,
          email: data.email,
          full_name: data.fullName,
          role: 'tenant',
          phone: data.phone,
        });

      if (profileError) {
        authLogger.error('Profile creation failed', profileError);
        throw new Error('שגיאה ביצירת הפרופיל');
      }

      authLogger.info('Profile created successfully');

      // Step 4: Link to project
      updateProgress(4, 'מקשר לפרויקט...');
      
      const { error: linkError } = await supabase
        .from('project_tenants')
        .insert({
          tenant_id: authData.user.id,
          project_id: projectData.project_id,
          unit_number: data.unitNumber || null,
        });

      if (linkError) {
        authLogger.error('Project linking failed', linkError);
        throw new Error('שגיאה בקישור לפרויקט');
      }

      authLogger.info('Successfully linked to project');

      // Complete
      updateProgress(4, 'הרישום הושלם בהצלחה!', true);
      
      // Auto-login
      const { data: loginData, error: loginError } = await supabase.auth.signInWithPassword({
        email: data.email,
        password: data.password,
      });

      if (loginError) {
        authLogger.error('Auto-login failed after registration', loginError);
        toast.success('נרשמת בהצלחה! אנא התחבר עם הפרטים שלך');
        return { success: false, requiresLogin: true };
      }

      authLogger.info('Enhanced registration completed successfully with auto-login');
      toast.success('נרשמת בהצלחה! מועבר לדשבורד...');
      
      return { success: true };
    } catch (error: any) {
      authLogger.error('Enhanced registration failed', error);
      toast.error(error.message || 'שגיאה בהרשמה');
      throw error;
    } finally {
      setIsRegistering(false);
    }
  };

  const getProgress = () => progress;

  return {
    registerTenant,
    isRegistering,
    getProgress,
  };
};
