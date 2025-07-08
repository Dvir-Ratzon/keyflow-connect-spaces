
import { supabase } from '@/integrations/supabase/client';

export const useRegistrationVerification = () => {
  const verifyRegistration = async (userId: string, projectId: string, contractorId: string) => {
    // הפחתת זמן המתנה מ-2 שניות ל-1 שנייה
    await new Promise(resolve => setTimeout(resolve, 1000));

    // Verify profile was created
    const { data: profileData, error: profileError } = await supabase
      .from('profiles')
      .select('id, role, full_name, email, phone')
      .eq('id', userId)
      .maybeSingle();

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
      .eq('tenant_id', userId)
      .eq('project_id', projectId)
      .maybeSingle();

    if (projectTenantError || !projectTenantData) {
      console.error('Project association verification failed:', projectTenantError);
      throw new Error('שגיאה בקישור הדייר לפרויקט');
    }

    // Verify contractor association
    if (projectTenantData.project?.contractor_id !== contractorId) {
      console.error('Contractor association mismatch:', {
        expected: contractorId,
        actual: projectTenantData.project?.contractor_id
      });
      throw new Error('שגיאה בקישור לקבלן');
    }

    return { profileData, projectTenantData };
  };

  return {
    verifyRegistration
  };
};
