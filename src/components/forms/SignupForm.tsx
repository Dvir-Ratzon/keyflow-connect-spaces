
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { toast } from 'sonner';
import { Eye, EyeOff } from 'lucide-react';

interface SignupFormProps {
  onSubmit: (data: {
    email: string;
    password: string;
    fullName: string;
    role: 'contractor' | 'tenant';
    projectCode?: string;
    unitNumber?: string;
  }) => Promise<{ error: any; switchToLogin?: boolean; autoLoggedIn?: boolean }>;
  loading: boolean;
  error: string;
}

export const SignupForm = ({ onSubmit, loading, error }: SignupFormProps) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [projectCode, setProjectCode] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [codeError, setCodeError] = useState('');
  const navigate = useNavigate();

  const validateProjectCode = (code: string) => {
    const trimmedCode = code.trim();
    if (!trimmedCode) {
      setCodeError('קוד פרויקט הוא שדה חובה');
      return false;
    }
    if (trimmedCode.length !== 6) {
      setCodeError('קוד פרויקט חייב להכיל 6 תווים בדיוק');
      return false;
    }
    if (!/^[A-Z0-9]+$/.test(trimmedCode)) {
      setCodeError('קוד פרויקט יכול להכיל רק אותיות באנגלית ומספרים');
      return false;
    }
    setCodeError('');
    return true;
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
      toast.error('נא למלא את הסיסמה');
      return;
    }
    
    if (password.length < 6) {
      toast.error('הסיסמה חייבת להכיל לפחות 6 תווים');
      return;
    }
    
    if (!validateProjectCode(projectCode)) {
      return;
    }

    try {
      const result = await onSubmit({
        email,
        password,
        fullName,
        role: 'tenant', // Always tenant for this form
        projectCode: projectCode.toUpperCase().trim(),
        unitNumber: undefined // Removed unit number field
      });

      // If auto-logged in successfully, don't need to do anything else
      // The navigation will be handled by the signup handler
      if (result?.autoLoggedIn) {
        console.log('SignupForm - User auto-logged in, navigation handled by signup handler');
        return;
      }

      // If we need to switch to login (fallback case)
      if (result?.switchToLogin) {
        console.log('SignupForm - Switching to login view (fallback)');
        // This would be handled by the parent component if needed
      }
    } catch (error) {
      console.error('SignupForm - Submit error:', error);
      // Error handling is already done in the signup handler
    }
  };

  const handleProjectCodeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '');
    if (value.length <= 6) {
      setProjectCode(value);
      if (codeError) {
        setCodeError('');
      }
    }
  };

  const handleContractorSignup = () => {
    navigate('/login-contractor');
  };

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
            disabled={loading}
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
            disabled={loading}
            dir="rtl"
          />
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
              disabled={loading}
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
              codeError ? 'border-red-500 focus:border-red-500 focus:ring-red-500' : ''
            }`}
            placeholder="ABC123"
            maxLength={6}
            disabled={loading}
            dir="ltr"
          />
          {codeError && (
            <p className="text-xs text-red-500 text-right mt-1">{codeError}</p>
          )}
          <p className="text-xs text-gray-500 text-right">הכנס את קוד הגישה בן 6 התווים שקיבלת מהקבלן</p>
        </div>
      </div>

      {error && (
        <Alert variant="destructive" className="text-right">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      <Button
        type="submit"
        className="w-full h-12 bg-green-500 hover:bg-green-600 text-white font-medium rounded-lg"
        disabled={loading || !projectCode.trim() || !!codeError}
      >
        {loading ? 'נרשם...' : 'התחבר כדייר'}
      </Button>

      <div className="text-center">
        <button
          type="button"
          onClick={handleContractorSignup}
          className="text-sm text-green-600 hover:text-green-500 underline mr-1 font-medium"
        >
          אתה קבלן? לחץ כאן להרשמה
        </button>
      </div>
    </form>
  );
};
