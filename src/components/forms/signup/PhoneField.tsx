import { FormField } from './FormField';

interface PhoneFieldProps {
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  disabled: boolean;
}

export const PhoneField = ({ value, onChange, disabled }: PhoneFieldProps) => {
  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    // Allow numbers, spaces, hyphens, and plus sign for international format
    const filteredValue = e.target.value.replace(/[^0-9\s\-+]/g, '');
    if (process.env.NODE_ENV === 'development') {
      console.log('Phone field changed to:', filteredValue);
    }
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
      placeholder="...הקלד את מספר הטלפון שלך כאן"
      disabled={disabled}
      dir="ltr"
    />
  );
};
