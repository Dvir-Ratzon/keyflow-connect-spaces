
import { useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useProjectCodeValidation } from './useProjectCodeValidation';
import { toast } from 'sonner';

interface TenantRegistrationData {
  email: string;
  password: string;
  fullName: string;
  projectCode: string;
  unitNumber?: string;
  phone: string; // Now required instead of optional
}

export const useEnhancedTenantRegistration = () => {
  const [isRegistering, setIsRegistering] = useState(false);
  const { validateProjectCode } = useProjectCodeValidation();

  const registerTenant = async (data: TenantRegistrationData) => {
    setIsRegistering(true);
    
    try {
      console.log('Starting enhanced tenant registration process for code:', data.projectCode);
      
      // Validate phone number is provided since it's now required
      if (!data.phone || !data.phone.trim()) {
        throw new Error('מספר טלפון נדרש');
      }

      // Step 1: Validate project code thoroughly
      const validation = await validateProjectCode(data.projectCode);
      
      console.log('Project code validation result:', validation);
      
      if (!validation.isValid) {
        console.log('Validation failed:', validation.errorMessage);
        throw new Error(validation.errorMessage || 'קוד פרויקט לא תקין');
      }

      if (!validation.projectId || !validation.contractorId) {
        throw new Error('לא ניתן לאתר את פרטי הפרויקט');
      }

      console.log('Project code validated successfully:', {
        projectId: validation.projectId,
        contractorId: validation.contractorId,
        projectName: validation.projectName
      });

      // Step 2: Check if user already exists
      const { data: existingUser, error: userCheckError } = await supabase
        .from('profiles')
        .select('id, email')
        .eq('email', data.email.toLowerCase().trim())
        .maybeSingle();

      console.log('Existing user check:', { existingUser, userCheckError });

      if (existingUser) {
        throw new Error('משתמש עם כתובת אימייל זו כבר רשום במערכת');
      }

      // Step 3: Create user account with enhanced metadata including required phone
      console.log('Creating user account with metadata:', {
        full_name: data.fullName.trim(),
        role: 'tenant',
        project_code: data.projectCode.toUpperCase().trim(),
        project_id: validation.projectId,
        contractor_id: validation.contractorId,
        unit_number: data.unitNumber?.trim() || null,
        phone: data.phone.trim()
      });

      const { data: authData, error: authError } = await supabase.auth.signUp({
        email: data.email.toLowerCase().trim(),
        password: data.password,
        options: {
          data: {
            full_name: data.fullName.trim(),
            role: 'tenant',
            project_code: data.projectCode.toUpperCase().trim(),
            project_id: validation.projectId,
            contractor_id: validation.contractorId,
            unit_number: data.unitNumber?.trim() || null,
            phone: data.phone.trim(),
            registration_source: 'enhanced_signup'
          }
        }
      });

      console.log('Auth signup result:', { authData, authError });

      if (authError) {
        console.error('Auth signup error:', authError);
        
        if (authError.message.includes('User already registered')) {
          throw new Error('המשתמש כבר רשום במערכת');
        } else if (authError.message.includes('Password should be at least')) {
          throw new Error('הסיסמה חייבת להכיל לפחות 6 תווים');
        } else {
          throw new Error('שגיאה ביצירת החשבון: ' + authError.message);
        }
      }

      if (!authData?.user) {
        throw new Error('לא ניתן ליצור את החשבון');
      }

      console.log('User account created successfully:', authData.user.id);

      // Step 4: Verify the database trigger created the associations correctly
      // Wait a moment for the trigger to complete
      await new Promise(resolve => setTimeout(resolve, 2000));

      // Verify profile was created
      const { data: profileData, error: profileError } = await supabase
        .from('profiles')
        .select('id, role, full_name, email, phone')
        .eq('id', authData.user.id)
        .maybeSingle();

      console.log('Profile verification:', { profileData, profileError });

      if (profileError || !profileData) {
        console.error('Profile verification failed:', profileError);
        throw new Error('שגיאה ביצירת פרופיל המשתמש');
      }

      // Verify project association was created
      const { data: projectTenantData, error: projectTenantError } = await supabase
        .from('project_tenants')
        .select(`
          id,
          tenant_id,
          project_id,
          unit_number,
          project:projects!project_tenants_project_id_fkey(
            id,
            name,
            contractor_id
          )
        `)
        .eq('tenant_id', authData.user.id)
        .eq('project_id', validation.projectId)
        .maybeSingle();

      console.log('Project tenant verification:', { projectTenantData, projectTenantError });

      if (projectTenantError || !projectTenantData) {
        console.error('Project association verification failed:', projectTenantError);
        throw new Error('שגיאה בקישור הדייר לפרויקט');
      }

      // Verify contractor association
      if (projectTenantData.project?.contractor_id !== validation.contractorId) {
        console.error('Contractor association mismatch:', {
          expected: validation.contractorId,
          actual: projectTenantData.project?.contractor_id
        });
        throw new Error('שגיאה בקישור לקבלן');
      }

      console.log('Registration completed successfully with full verification');
      
      toast.success(`נרשמת בהצלחה לפרויקט "${validation.projectName}"`);
      
      return {
        success: true,
        userId: authData.user.id,
        projectId: validation.projectId,
        contractorId: validation.contractorId,
        projectName: validation.projectName
      };

    } catch (error: any) {
      console.error('Enhanced tenant registration failed:', error);
      
      const errorMessage = error?.message || 'שגיאה לא צפויה ברישום';
      toast.error(errorMessage);
      
      throw error;
    } finally {
      setIsRegistering(false);
    }
  };

  return {
    registerTenant,
    isRegistering
  };
};
