
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { toast } from 'sonner';
import { useEnhancedTenantRegistration } from '@/hooks/useEnhancedTenantRegistration';
import { useRegistrationState } from '@/hooks/auth/useRegistrationState';
import { useFormValidation } from '@/hooks/validation/useFormValidation';
import { FormField } from './signup/FormField';
import { ProjectCodeField } from './signup/ProjectCodeField';
import { PasswordField } from './signup/PasswordField';
import { PhoneField } from './signup/PhoneField';
import { RegistrationProgress } from './signup/RegistrationProgress';

interface SignupFormProps {
  onSubmit: (data: {
    email: string;
    password: string;
    fullName: string;
    role: 'contractor' | 'tenant';
    projectCode?: string;
    unitNumber?: string;
    phone?: string;
  }) => Promise<{ error: any; switchToLogin?: boolean; autoLoggedIn?: boolean }>;
  loading: boolean;
  error: string;
}

export const SignupForm = ({ onSubmit, loading, error }: SignupFormProps) => {
  const navigate = useNavigate();
  const { registerTenant, isRegistering, getProgress } = useEnhancedTenantRegistration();
  const { validatePhoneNumber } = useFormValidation();
  
  const {
    email,
    setEmail,
    password,
    setPassword,
    fullName,
    setFullName,
    phone,
    setPhone,
    projectCode,
    setProjectCode,
    codeError,
    setCodeError,
    codeValidated,
    setCodeValidated
  } = useRegistrationState();

  const handleProjectCodeValidation = (isValid: boolean, errorMsg: string) => {
    setCodeValidated(isValid);
    setCodeError(errorMsg);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    setCodeError('');
    
    // Validation
    if (!fullName.trim()) {
      toast.error('נא למלא את השם המלא');
      return;
    }
    
    if (!email.trim()) {
      toast.error('נא למלא את כתובת האימייל');
      return;
    }
    
    if (!password.trim()) {
      toast.error('נא למלא את הסיסמה');
      return;
    }
    
    if (password.length < 6) {
      toast.error('הסיסמה חייבת להכיל לפחות 6 תווים');
      return;
    }

    if (!phone.trim()) {
      toast.error('נא למלא את מספר הטלפון');
      return;
    }

    if (!validatePhoneNumber(phone)) {
      toast.error('נא להזין מספר טלפון תקין');
      return;
    }
    
    if (!codeValidated || codeError) {
      toast.error('נא לוודא שקוד הפרויקט תקין');
      return;
    }

    console.log('SignupForm - Starting registration with data:', {
      email: email.trim(),
      fullName: fullName.trim(),
      projectCode: projectCode.toUpperCase().trim(),
      phone: phone.trim(),
    });

    try {
      const result = await registerTenant({
        email: email.trim(),
        password,
        fullName: fullName.trim(),
        projectCode: projectCode.toUpperCase().trim(),
        unitNumber: undefined,
        phone: phone.trim()
      });

      if (result.success) {
        console.log('SignupForm - Enhanced registration completed successfully, auto-navigating to tenant dashboard');
        
        setTimeout(() => {
          navigate('/tenant', { replace: true });
        }, 1500);
        
        return;
      }
    } catch (error: any) {
      console.error('SignupForm - Enhanced registration failed:', error);
      
      console.log('SignupForm - Falling back to original registration system');
      
      try {
        const result = await onSubmit({
          email,
          password,
          fullName,
          role: 'tenant',
          projectCode: projectCode.toUpperCase().trim(),
          unitNumber: undefined,
          phone: phone.trim()
        });

        if (result?.autoLoggedIn) {
          console.log('SignupForm - Original system auto-logged in user');
          return;
        }

        if (result?.switchToLogin) {
          console.log('SignupForm - Original system requests login switch');
        }
      } catch (fallbackError) {
        console.error('SignupForm - Both registration systems failed:', fallbackError);
      }
    }
  };

  const handleContractorSignup = () => {
    navigate('/login-contractor');
  };

  const isFormLoading = loading || isRegistering;
  const isSubmitDisabled = isFormLoading || !projectCode.trim() || !!codeError || !codeValidated || !phone.trim();
  const progress = getProgress();

  return (
    <div className="space-y-6">
      {/* Registration Progress */}
      <RegistrationProgress 
        progress={progress}
        isVisible={isRegistering}
      />

      {/* Registration Form */}
      <form onSubmit={handleSubmit} className={`space-y-6 ${isRegistering ? 'opacity-50 pointer-events-none' : ''}`}>
        <div className="space-y-4">
          <FormField
            id="fullName"
            label="שם מלא"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            required
            placeholder="הקלד את השם שלך כאן..."
            disabled={isFormLoading}
          />

          <FormField
            id="email"
            label="כתובת אימייל"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            placeholder="הקלד את האימייל שלך כאן..."
            disabled={isFormLoading}
          />

          <PhoneField
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            disabled={isFormLoading}
          />

          <PasswordField
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            disabled={isFormLoading}
          />

          <ProjectCodeField
            value={projectCode}
            onChange={setProjectCode}
            isLoading={isFormLoading}
            onValidationChange={handleProjectCodeValidation}
          />
        </div>

        {error && (
          <Alert variant="destructive" className="text-right">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        <Button
          type="submit"
          className="w-full h-12 bg-green-500 hover:bg-green-600 text-white font-medium rounded-lg disabled:opacity-50"
          disabled={isSubmitDisabled}
        >
          {isFormLoading ? 'נרשם...' : 'התחבר כדייר'}
        </Button>

        <div className="text-center">
          <button
            type="button"
            onClick={handleContractorSignup}
            className="text-sm text-blue-600 hover:text-blue-500 underline mr-1 font-medium"
            disabled={isRegistering}
          >
            אתה קבלן? לחץ כאן להרשמה
          </button>
        </div>
      </form>
    </div>
  );
};
