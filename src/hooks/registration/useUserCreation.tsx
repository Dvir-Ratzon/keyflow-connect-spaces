
import { supabase } from '@/integrations/supabase/client';
import { authLogger } from '@/utils/logger';

export const useUserCreation = () => {
  const createUserAccount = async (data: {
    email: string;
    password: string;
    fullName: string;
    projectCode: string;
    phone: string;
    projectId: string;
    contractorId: string;
    unitNumber?: string;
  }) => {
    authLogger.info('Creating user account', {
      email: data.email,
      fullName: data.fullName,
      phone: data.phone,
      projectCode: data.projectCode
    });

    const { data: authData, error: authError } = await supabase.auth.signUp({
      email: data.email.toLowerCase().trim(),
      password: data.password,
      options: {
        data: {
          full_name: data.fullName.trim(),
          role: 'tenant',
          project_code: data.projectCode.toUpperCase().trim(),
          project_id: data.projectId,
          contractor_id: data.contractorId,
          unit_number: data.unitNumber?.trim() || null,
          phone: data.phone.trim(),
          registration_source: 'enhanced_signup'
        }
      }
    });

    if (authError) {
      authLogger.error('Auth signup error', authError);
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

    authLogger.info('User created successfully', { userId: authData.user.id });

    // הפחתת זמן המתנה מ-3 שניות לשנייה אחת
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    // Verify profile was created with phone number
    try {
      const { data: profile, error: profileFetchError } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', authData.user.id)
        .single();

      if (profileFetchError) {
        authLogger.error('Profile fetch error', profileFetchError);
        throw new Error('שגיאה בקריאת הפרופיל');
      }

      authLogger.debug('Profile found', profile);

      // Check if phone was saved correctly, if not update it
      if (!profile.phone || profile.phone !== data.phone.trim()) {
        authLogger.warn('Phone not saved correctly, updating profile', { 
          expected: data.phone.trim(), 
          got: profile.phone 
        });
        
        const { error: updateError } = await supabase
          .from('profiles')
          .update({ 
            phone: data.phone.trim(),
            full_name: data.fullName.trim()
          })
          .eq('id', authData.user.id);

        if (updateError) {
          authLogger.error('Profile update error', updateError);
          throw new Error('שגיאה בעדכון הפרופיל');
        }

        authLogger.info('Profile updated with correct phone number');
      } else {
        authLogger.info('Phone saved correctly during registration', { phone: profile.phone });
      }
    } catch (error) {
      authLogger.error('Error in profile verification/update', error);
      throw error;
    }

    return authData.user;
  };

  return {
    createUserAccount
  };
};
