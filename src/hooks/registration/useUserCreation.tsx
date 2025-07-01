
import { supabase } from '@/integrations/supabase/client';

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
    console.log('Creating user account with data:', {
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
          phone: data.phone.trim(), // וידוא ששדה הטלפון נשלח
          registration_source: 'enhanced_signup'
        }
      }
    });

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

    console.log('User created successfully, ID:', authData.user.id);

    // Wait longer for the trigger to complete
    await new Promise(resolve => setTimeout(resolve, 3000));
    
    // Verify profile was created with phone number
    try {
      const { data: profile, error: profileFetchError } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', authData.user.id)
        .single();

      if (profileFetchError) {
        console.error('Profile fetch error:', profileFetchError);
        throw new Error('שגיאה בקריאת הפרופיל');
      }

      console.log('Profile found:', profile);

      // Check if phone was saved correctly, if not update it
      if (!profile.phone || profile.phone !== data.phone.trim()) {
        console.log('Phone not saved correctly, updating profile. Expected:', data.phone.trim(), 'Got:', profile.phone);
        
        const { error: updateError } = await supabase
          .from('profiles')
          .update({ 
            phone: data.phone.trim(),
            full_name: data.fullName.trim()
          })
          .eq('id', authData.user.id);

        if (updateError) {
          console.error('Profile update error:', updateError);
          throw new Error('שגיאה בעדכון הפרופיל');
        }

        console.log('Profile updated with correct phone number');
      } else {
        console.log('Phone saved correctly during registration:', profile.phone);
      }
    } catch (error) {
      console.error('Error in profile verification/update:', error);
      throw error;
    }

    return authData.user;
  };

  return {
    createUserAccount
  };
};
