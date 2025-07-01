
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

    // עדכון נוסף של הפרופיל עם הטלפון במיוחד אם זה לא עודכן בטריגר
    try {
      await new Promise(resolve => setTimeout(resolve, 1000)); // המתנה קצרה לוודא שהטריגר רץ
      
      const { error: updateError } = await supabase
        .from('profiles')
        .update({ 
          phone: data.phone.trim(),
          full_name: data.fullName.trim() 
        })
        .eq('id', authData.user.id);

      if (updateError) {
        console.warn('Warning: Could not update phone in profile:', updateError);
      }
    } catch (error) {
      console.warn('Warning: Error updating profile after signup:', error);
    }

    return authData.user;
  };

  return {
    createUserAccount
  };
};
