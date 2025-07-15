
import { ReactNode } from 'react';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';

interface FormFieldProps {
  id: string;
  label: string;
  type?: string;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  required?: boolean;
  placeholder?: string;
  disabled?: boolean;
  dir?: 'rtl' | 'ltr';
  className?: string;
  helpText?: string;
  errorText?: string;
  successText?: string;
  maxLength?: number;
  children?: ReactNode;
}

export const FormField = ({
  id,
  label,
  type = 'text',
  value,
  onChange,
  required = false,
  placeholder,
  disabled = false,
  dir = 'rtl',
  className = '',
  helpText,
  errorText,
  successText,
  maxLength,
  children
}: FormFieldProps) => {
  const baseInputClasses = `text-right h-12 border-gray-200 focus:border-green-500 focus:ring-green-500 placeholder:text-right ${className}`;
  
  return (
    <div className="space-y-2">
      <Label htmlFor={id} className="text-right block text-sm font-medium text-gray-700">
        {label} {required && '*'}
      </Label>
      <div className="relative">
        <Input
          id={id}
          type={type}
          value={value}
          onChange={onChange}
          required={required}
          className={baseInputClasses}
          placeholder={placeholder}
          disabled={disabled}
          dir={dir}
          maxLength={maxLength}
        />
        {children}
      </div>
      {errorText && (
        <p className="text-xs text-red-500 text-right mt-1">{errorText}</p>
      )}
      {successText && (
        <p className="text-xs text-green-600 text-right mt-1">{successText}</p>
      )}
      {helpText && (
        <p className="text-xs text-gray-500 text-right">{helpText}</p>
      )}
    </div>
  );
};
