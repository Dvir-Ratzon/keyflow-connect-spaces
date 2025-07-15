
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Phone } from 'lucide-react';
import { authLogger } from '@/utils/logger';

interface PhoneFieldProps {
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  disabled?: boolean;
}

export const PhoneField = ({ value, onChange, disabled = false }: PhoneFieldProps) => {
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const phoneValue = e.target.value;
    authLogger.debug('Phone field value changed', { hasValue: !!phoneValue, length: phoneValue.length });
    onChange(e);
  };

  return (
    <div className="space-y-2">
      <Label 
        htmlFor="phone" 
        className="text-right block text-sm font-medium text-gray-700"
      >
        * מספר טלפון
      </Label>
      <div className="relative">
        <Input
          id="phone"
          type="tel"
          value={value}
          onChange={handleChange}
          required
          className="text-right h-12 border-gray-200 focus:border-green-500 focus:ring-green-500 pl-10 placeholder:text-right"
          placeholder="05X-XXXXXXX"
          disabled={disabled}
          dir="rtl"
        />
        <Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
      </div>
      <p className="text-xs text-gray-500 text-right">
        הזן מספר טלפון תקין (לדוגמה: 050-1234567)
      </p>
    </div>
  );
};
