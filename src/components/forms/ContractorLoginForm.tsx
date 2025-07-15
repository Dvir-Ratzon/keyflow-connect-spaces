
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { toast } from 'sonner';
import { Eye, EyeOff } from 'lucide-react';
import { Link } from 'react-router-dom';
import { uiLogger } from '@/utils/logger';

interface ContractorLoginFormProps {
  onSubmit: (data: { email: string; password: string }) => Promise<void>;
  loading: boolean;
  error: string;
}

export const ContractorLoginForm = ({ onSubmit, loading, error }: ContractorLoginFormProps) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    uiLogger.debug('Contractor login form validation started', { email, hasPassword: !!password });
    
    // Validation
    if (!email.trim()) {
      uiLogger.warn('Login form validation failed: missing email');
      toast.error('נא למלא את כתובת האימייל');
      return;
    }
    
    if (!password.trim()) {
      uiLogger.warn('Login form validation failed: missing password');
      toast.error('נא למלא את הסיסמה');
      return;
    }

    uiLogger.info('Contractor login form validated, submitting', { email });
    await onSubmit({
      email: email.trim(),
      password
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
          <Label htmlFor="email" className="text-right block text-sm font-medium text-gray-700 mb-1">
            כתובת אימייל
          </Label>
          <Input
            id="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            className="text-right h-12 border-gray-200 focus:border-blue-500 focus:ring-blue-500 placeholder:text-right"
            placeholder="המייל שאיתו נרשמת"
            disabled={loading}
            dir="rtl"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="password" className="text-right block text-sm font-medium text-gray-700 mb-1">
            סיסמה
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
          <div className="mt-1 text-right">
            <Link
              to="/forgot-password"
              className="text-sm text-black hover:text-gray-700 underline font-medium"
            >
              שכחתי סיסמה
            </Link>
          </div>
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
        {loading ? 'מתחבר...' : 'התחבר'}
      </Button>

      <div className="text-center space-y-2">
        <Link
          to="/auth"
          className="text-sm text-blue-600 hover:text-blue-500 underline font-medium block"
        >
          דייר? התחבר כאן
        </Link>
      </div>
    </form>
  );
};
