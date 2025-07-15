
import { useState } from 'react';
import { toast } from 'sonner';
import { useRegistrationValidation } from './registration/useRegistrationValidation';
import { useUserCreation } from './registration/useUserCreation';
import { useRegistrationVerification } from './registration/useRegistrationVerification';
import { useRegistrationSteps } from './registration/useRegistrationSteps';

interface TenantRegistrationData {
  email: string;
  password: string;
  fullName: string;
  projectCode: string;
  unitNumber?: string;
  phone: string;
}

export const useEnhancedTenantRegistration = () => {
  const [isRegistering, setIsRegistering] = useState(false);
  const { validateRegistrationData, checkExistingUser } = useRegistrationValidation();
  const { createUserAccount } = useUserCreation();
  const { verifyRegistration } = useRegistrationVerification();
  const { updateStep, getProgress, reset } = useRegistrationSteps();

  const registerTenant = async (data: TenantRegistrationData) => {
    setIsRegistering(true);
    reset();
    
    try {
      console.log('Enhanced tenant registration - Starting process for code:', data.projectCode);
      
      // Step 1: Validate project code and data
      updateStep('validating_code');
      const validation = await validateRegistrationData(data);
      console.log('Enhanced tenant registration - Project code validation result:', validation);

      // Step 2: Check if user already exists
      updateStep('checking_user');
      await checkExistingUser(data.email);

      // Step 3: Create user account with proper metadata  
      updateStep('creating_account');
      console.log('Enhanced tenant registration - Creating user account with metadata');
      
      const user = await createUserAccount({
        email: data.email,
        password: data.password,
        fullName: data.fullName,
        projectCode: data.projectCode,
        phone: data.phone,
        projectId: validation.projectId!,
        contractorId: validation.contractorId!,
        unitNumber: data.unitNumber
      });

      console.log('Enhanced tenant registration - User account created successfully:', user.id);

      // Step 4: Link to project
      updateStep('linking_project');
      // רדוצים את זמן ההמתנה מ-3 שניות ל-1 שנייה
      await new Promise(resolve => setTimeout(resolve, 1000));

      // Step 5: Verify the registration completed successfully
      updateStep('verifying_registration');
      await verifyRegistration(user.id, validation.projectId!, validation.contractorId!);

      // Step 6: Complete registration
      updateStep('completing');
      await new Promise(resolve => setTimeout(resolve, 500));

      updateStep('success');
      console.log('Enhanced tenant registration - Registration completed successfully with full verification');
      
      toast.success(`נרשמת בהצלחה לפרויקט "${validation.projectName}"`);
      
      return {
        success: true,
        userId: user.id,
        projectId: validation.projectId,
        contractorId: validation.contractorId,
        projectName: validation.projectName
      };

    } catch (error: any) {
      console.error('Enhanced tenant registration - Registration failed:', error);
      updateStep('error');
      
      const errorMessage = error?.message || 'שגיאה לא צפויה ברישום';
      toast.error(errorMessage);
      
      throw error;
    } finally {
      setIsRegistering(false);
    }
  };

  return {
    registerTenant,
    isRegistering,
    getProgress,
    reset
  };
};
