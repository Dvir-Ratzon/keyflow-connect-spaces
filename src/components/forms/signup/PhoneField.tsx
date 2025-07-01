
import { FormField } from './FormField';

interface PhoneFieldProps {
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  disabled: boolean;
}

export const PhoneField = ({ value, onChange, disabled }: PhoneFieldProps) => {
  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const filteredValue = e.target.value.replace(/[^0-9\s-]/g, '');
    onChange({ ...e, target: { ...e.target, value: filteredValue } });
  };

  return (
    <FormField
      id="phone"
      label="מספר טלפון"
      type="tel"
      value={value}
      onChange={handlePhoneChange}
      required
      placeholder="050-1234567"
      disabled={disabled}
      helpText="נדרש מספר טלפון ישראלי תקין - לדוגמה: 050-1234567"
    />
  );
};
