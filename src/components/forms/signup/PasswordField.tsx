
import { useState } from 'react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Eye, EyeOff } from 'lucide-react';
import { authLogger } from '@/utils/logger';

interface PasswordFieldProps {
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  disabled?: boolean;
}

export const PasswordField = ({ value, onChange, disabled = false }: PasswordFieldProps) => {
  const [showPassword, setShowPassword] = useState(false);

  const handleTogglePassword = () => {
    const newState = !showPassword;
    authLogger.debug('Password visibility toggled', { showPassword: newState });
    setShowPassword(newState);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const passwordValue = e.target.value;
    authLogger.debug('Password field changed', { length: passwordValue.length });
    onChange(e);
  };

  return (
    <div className="space-y-2">
      <Label 
        htmlFor="password" 
        className="text-right block text-sm font-medium text-gray-700"
      >
        * סיסמה
      </Label>
      <div className="relative">
        <Input
          id="password"
          type={showPassword ? 'text' : 'password'}
          value={value}
          onChange={handleChange}
          required
          className="text-right h-12 border-gray-200 focus:border-green-500 focus:ring-green-500 pl-10 placeholder:text-right"
          placeholder="הזן סיסמה (לפחות 6 תווים)"
          disabled={disabled}
          dir="rtl"
        />
        <button
          type="button"
          onClick={handleTogglePassword}
          className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
          disabled={disabled}
        >
          {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
        </button>
      </div>
      <p className="text-xs text-gray-500 text-right">
        הסיסמה חייבת להכיל לפחות 6 תווים
      </p>
    </div>
  );
};
