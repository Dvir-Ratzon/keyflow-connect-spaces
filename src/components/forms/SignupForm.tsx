import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { toast } from 'sonner';
import { Eye, EyeOff } from 'lucide-react';
import { useEnhancedTenantRegistration } from '@/hooks/useEnhancedTenantRegistration';
import { useProjectCodeValidation } from '@/hooks/useProjectCodeValidation';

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
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [projectCode, setProjectCode] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [codeError, setCodeError] = useState('');
  const [codeValidated, setCodeValidated] = useState(false);
  const [isValidatingCode, setIsValidatingCode] = useState(false);
  const navigate = useNavigate();
  
  const { registerTenant, isRegistering } = useEnhancedTenantRegistration();
  const { validateProjectCode } = useProjectCodeValidation();

  const validateProjectCodeInput = async (code: string) => {
    const trimmedCode = code.trim();
    if (!trimmedCode) {
      setCodeError('קוד פרויקט הוא שדה חובה');
      setCodeValidated(false);
      return false;
    }
    if (trimmedCode.length !== 6) {
      setCodeError('קוד פרויקט חייב להכיל 6 תווים בדיוק');
      setCodeValidated(false);
      return false;
    }
    if (!/^[A-Z0-9]+$/i.test(trimmedCode)) {
      setCodeError('קוד פרויקט יכול להכיל רק אותיות באנגלית ומספרים');
      setCodeValidated(false);
      return false;
    }

    // Real-time validation when code is complete
    if (trimmedCode.length === 6) {
      setIsValidatingCode(true);
      try {
        const validation = await validateProjectCode(trimmedCode);
        if (!validation.isValid) {
          setCodeError(validation.errorMessage || 'קוד פרויקט לא תקין');
          setCodeValidated(false);
          return false;
        } else {
          setCodeError('');
          setCodeValidated(true);
          toast.success(`קוד פרויקט תקין - "${validation.projectName}"`);
          return true;
        }
      } catch (error) {
        setCodeError('שגיאה בבדיקת קוד הפרויקט');
        setCodeValidated(false);
        return false;
      } finally {
        setIsValidatingCode(false);
      }
    }

    setCodeError('');
    setCodeValidated(false);
    return true;
  };

  const validatePhoneNumber = (phoneNumber: string) => {
    const trimmedPhone = phoneNumber.trim();
    if (!trimmedPhone) return false; // טלפון חובה
    
    // בדיקה בסיסית למספר טלפון ישראלי
    const phoneRegex = /^(05[0-9]|02|03|04|08|09)-?[0-9]{7}$|^05[0-9]-?[0-9]{7}$/;
    return phoneRegex.test(trimmedPhone.replace(/[-\s]/g, ''));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Clear previous errors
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
      toast.error('နא למלא את הסיסמה');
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
    
    const codeValid = await validateProjectCodeInput(projectCode);
    if (!codeValid || !codeValidated) {
      toast.error('נא לוודא שקוד הפרויקט תקין');
      return;
    }

    try {
      // Use enhanced registration system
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
        
        // Navigate to tenant dashboard after a short delay
        setTimeout(() => {
          navigate('/tenant', { replace: true });
        }, 1500);
        
        return;
      }
    } catch (error: any) {
      console.error('SignupForm - Enhanced registration failed:', error);
      
      // If enhanced registration fails, fallback to original system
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
        // Error handling is done by the parent systems
      }
    }
  };

  const handleProjectCodeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    // Get the raw input value
    const rawValue = e.target.value;
    
    // Allow uppercase and lowercase letters, and numbers - then convert to uppercase
    const filteredValue = rawValue.replace(/[^A-Za-z0-9]/g, '');
    const uppercaseValue = filteredValue.toUpperCase();
    
    if (uppercaseValue.length <= 6) {
      setProjectCode(uppercaseValue);
      setCodeValidated(false); // Reset validation when code changes
      if (codeError) {
        setCodeError('');
      }
      
      // Validate as user types when code is complete
      if (uppercaseValue.length === 6) {
        validateProjectCodeInput(uppercaseValue);
      }
    }
  };

  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    // Allow only numbers, spaces, and dashes
    const filteredValue = value.replace(/[^0-9\s-]/g, '');
    setPhone(filteredValue);
  };

  const handleContractorSignup = () => {
    navigate('/login-contractor');
  };

  const isFormLoading = loading || isRegistering || isValidatingCode;
  const isSubmitDisabled = isFormLoading || !projectCode.trim() || !!codeError || !codeValidated || !phone.trim();

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="fullName" className="text-right block text-sm font-medium text-gray-700">
            שם מלא *
          </Label>
          <Input
            id="fullName"
            type="text"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            required
            className="text-right h-12 border-gray-200 focus:border-green-500 focus:ring-green-500 placeholder:text-right"
            placeholder="הקלד את השם שלך כאן..."
            disabled={isFormLoading}
            dir="rtl"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="email" className="text-right block text-sm font-medium text-gray-700">
            כתובת אימייל *
          </Label>
          <Input
            id="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            className="text-right h-12 border-gray-200 focus:border-green-500 focus:ring-green-500 placeholder:text-right"
            placeholder="הקלד את האימייל שלך כאן..."
            disabled={isFormLoading}
            dir="rtl"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="phone" className="text-right block text-sm font-medium text-gray-700">
            מספר טלפון *
          </Label>
          <Input
            id="phone"
            type="tel"
            value={phone}
            onChange={handlePhoneChange}
            required
            className="text-right h-12 border-gray-200 focus:border-green-500 focus:ring-green-500 placeholder:text-right"
            placeholder="050-1234567"
            disabled={isFormLoading}
            dir="rtl"
          />
          <p className="text-xs text-gray-500 text-right">נדרש מספר טלפון ישראלי תקין - לדוגמה: 050-1234567</p>
        </div>

        <div className="space-y-2">
          <Label htmlFor="password" className="text-right block text-sm font-medium text-gray-700">
            סיסמה *
          </Label>
          <div className="relative">
            <Input
              id="password"
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="text-right h-12 border-gray-200 focus:border-green-500 focus:ring-green-500 pl-10 placeholder:text-right"
              placeholder="הקלד את הסיסמה שלך כאן..."
              disabled={isFormLoading}
              dir="rtl"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
            >
              {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
            </button>
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="projectCode" className="text-right block text-sm font-medium text-gray-700">
            קוד פרויקט *
          </Label>
          <Input
            id="projectCode"
            type="text"
            value={projectCode}
            onChange={handleProjectCodeChange}
            required
            className={`text-center h-12 border-gray-200 focus:border-green-500 focus:ring-green-500 font-mono tracking-widest ${
              codeError ? 'border-red-500 focus:border-red-500 focus:ring-red-500' : 
              codeValidated ? 'border-green-500 bg-green-50' : ''
            } ${isValidatingCode ? 'bg-yellow-50' : ''}`}
            placeholder="ABC123"
            maxLength={6}
            disabled={isFormLoading}
            dir="ltr"
          />
          {codeError && (
            <p className="text-xs text-red-500 text-right mt-1">{codeError}</p>
          )}
          {isValidatingCode && (
            <p className="text-xs text-blue-500 text-right mt-1">בודק קוד פרויקט...</p>
          )}
          {codeValidated && !codeError && (
            <p className="text-xs text-green-600 text-right mt-1">✓ קוד פרויקט תקין</p>
          )}
          <p className="text-xs text-gray-500 text-right">הכנס את קוד הגישה בן 6 התווים (אותיות גדולות באנגלית ומספרים) שקיבלת מהקבלן</p>
        </div>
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
        >
          אתה קבלן? לחץ כאן להרשמה
        </button>
      </div>
    </form>
  );
};
