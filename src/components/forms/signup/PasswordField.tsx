
import { useState } from 'react';
import { FormField } from './FormField';
import { Eye, EyeOff } from 'lucide-react';

interface PasswordFieldProps {
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  disabled: boolean;
}

export const PasswordField = ({ value, onChange, disabled }: PasswordFieldProps) => {
  const [showPassword, setShowPassword] = useState(false);

  return (
    <FormField
      id="password"
      label="סיסמה"
      type={showPassword ? 'text' : 'password'}
      value={value}
      onChange={onChange}
      required
      className="pl-10"
      placeholder="הקלד את הסיסמה שלך כאן..."
      disabled={disabled}
    >
      <button
        type="button"
        onClick={() => setShowPassword(!showPassword)}
        className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
      >
        {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
      </button>
    </FormField>
  );
};
