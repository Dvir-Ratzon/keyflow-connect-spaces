
import { useState } from 'react';
import { toast } from 'sonner';
import { useRegistrationValidation } from './registration/useRegistrationValidation';
import { useUserCreation } from './registration/useUserCreation';
import { useRegistrationVerification } from './registration/useRegistrationVerification';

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

  const registerTenant = async (data: TenantRegistrationData) => {
    setIsRegistering(true);
    
    try {
      console.log('Enhanced tenant registration - Starting process for code:', data.projectCode);
      console.log('Enhanced tenant registration - Full data:', {
        email: data.email,
        fullName: data.fullName,
        projectCode: data.projectCode,
        unitNumber: data.unitNumber,
        phone: data.phone
      });
      
      // Step 1: Validate project code and data
      const validation = await validateRegistrationData(data);
      
      console.log('Enhanced tenant registration - Project code validation result:', validation);

      // Step 2: Check if user already exists
      await checkExistingUser(data.email);

      // Step 3: Create user account with proper metadata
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

      // Step 4: Verify the registration completed successfully
      await verifyRegistration(user.id, validation.projectId!, validation.contractorId!);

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
