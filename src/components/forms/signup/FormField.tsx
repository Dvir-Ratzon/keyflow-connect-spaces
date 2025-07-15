
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { uiLogger } from '@/utils/logger';

interface FormFieldProps {
  id: string;
  label: string;
  type?: string;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  required?: boolean;
  placeholder?: string;
  disabled?: boolean;
}

export const FormField = ({ 
  id, 
  label, 
  type = 'text', 
  value, 
  onChange, 
  required = false, 
  placeholder, 
  disabled = false 
}: FormFieldProps) => {
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    uiLogger.debug('Form field changed', { 
      fieldId: id, 
      hasValue: !!e.target.value,
      valueLength: e.target.value.length 
    });
    onChange(e);
  };

  return (
    <div className="space-y-2">
      <Label 
        htmlFor={id} 
        className="text-right block text-sm font-medium text-gray-700"
      >
        {required && '* '}{label}
      </Label>
      <Input
        id={id}
        type={type}
        value={value}
        onChange={handleChange}
        required={required}
        className="text-right h-12 border-gray-200 focus:border-green-500 focus:ring-green-500 placeholder:text-right"
        placeholder={placeholder}
        disabled={disabled}
        dir="rtl"
      />
    </div>
  );
};
