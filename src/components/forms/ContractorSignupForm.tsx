
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { toast } from 'sonner';
import { Eye, EyeOff } from 'lucide-react';
import { uiLogger } from '@/utils/logger';

interface ContractorSignupFormProps {
  onSubmit: (data: {
    email: string;
    password: string;
    fullName: string;
    phone?: string;
    role: 'contractor';
  }) => Promise<void>;
  loading: boolean;
  error: string;
}

export const ContractorSignupForm = ({ onSubmit, loading, error }: ContractorSignupFormProps) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    uiLogger.debug('Contractor signup form validation started', { 
      email, 
      fullName, 
      phone, 
      hasPassword: !!password 
    });
    
    // Validation
    if (!fullName.trim()) {
      uiLogger.warn('Signup form validation failed: missing company name');
      toast.error('נא למלא את שם החברה');
      return;
    }
    
    if (!email.trim()) {
      uiLogger.warn('Signup form validation failed: missing email');
      toast.error('נא למלא את כתובת האימייל');
      return;
    }
    
    if (!password.trim()) {
      uiLogger.warn('Signup form validation failed: missing password');
      toast.error('נא למלא את הסיסמה');
      return;
    }
    
    if (password.length < 6) {
      uiLogger.warn('Signup form validation failed: password too short');
      toast.error('הסיסמה חייבת להכיל לפחות 6 תווים');
      return;
    }

    uiLogger.info('Contractor signup form validated, submitting', { email, fullName });
    await onSubmit({
      email,
      password,
      fullName,
      phone: phone.trim() || undefined,
      role: 'contractor'
    });
  };

  const togglePasswordVisibility = () => {
    uiLogger.debug('Password visibility toggled', { showPassword: !showPassword });
    setShowPassword(!showPassword);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6" dir="rtl">
      <div className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="fullName" className="text-right block text-sm font-medium text-gray-700 mb-1">
            * שם חברה
          </Label>
          <Input
            id="fullName"
            type="text"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            required
            className="text-right h-12 border-gray-200 focus:border-blue-500 focus:ring-blue-500 placeholder:text-right"
            placeholder="שם החברה"
            disabled={loading}
            dir="rtl"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="email" className="text-right block text-sm font-medium text-gray-700 mb-1">
            * כתובת אימייל החברה
          </Label>
          <Input
            id="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            className="text-right h-12 border-gray-200 focus:border-blue-500 focus:ring-blue-500 placeholder:text-right"
            placeholder="אימייל החברה"
            disabled={loading}
            dir="rtl"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="password" className="text-right block text-sm font-medium text-gray-700 mb-1">
            * סיסמה
          </Label>
          <div className="relative">
            <Input
              id="password"
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="text-right h-12 border-gray-200 focus:border-blue-500 focus:ring-blue-500 pl-10 placeholder:text-right"
              placeholder="••••••••"
              disabled={loading}
              dir="rtl"
            />
            <button
              type="button"
              onClick={togglePasswordVisibility}
              className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
            >
              {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
            </button>
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="phone" className="text-right block text-sm font-medium text-gray-700 mb-1">
            מספר טלפון חברה (אופציונלי)
          </Label>
          <Input
            id="phone"
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className="text-right h-12 border-gray-200 focus:border-blue-500 focus:ring-blue-500 placeholder:text-right"
            placeholder="טלפון חברה"
            disabled={loading}
            dir="rtl"
          />
        </div>
      </div>

      {error && (
        <Alert variant="destructive" className="text-right">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      <Button 
        type="submit" 
        className="w-full h-12 bg-blue-500 hover:bg-blue-600 text-white font-medium rounded-lg" 
        disabled={loading}
      >
        {loading ? 'נרשם...' : 'הרשם כקבלן'}
      </Button>
    </form>
  );
};
