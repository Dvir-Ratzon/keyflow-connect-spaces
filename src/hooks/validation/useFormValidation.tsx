
import { authLogger } from '@/utils/logger';

export const useFormValidation = () => {
  const validateEmail = (email: string): boolean => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const isValid = emailRegex.test(email);
    authLogger.debug('Email validation', { email, isValid });
    return isValid;
  };

  const validatePhoneNumber = (phone: string): boolean => {
    // Israeli phone number patterns
    const patterns = [
      /^05[0-9]-?\d{7}$/,           // Mobile: 05X-XXXXXXX or 05XXXXXXXXX
      /^0[2-4,8-9]-?\d{7}$/,       // Landline: 0X-XXXXXXX or 0XXXXXXXXX
      /^\+972-?5[0-9]-?\d{7}$/,    // International mobile
      /^\+972-?[2-4,8-9]-?\d{7}$/  // International landline
    ];
    
    const cleanPhone = phone.replace(/\s/g, '');
    const isValid = patterns.some(pattern => pattern.test(cleanPhone));
    
    authLogger.debug('Phone validation', { 
      phone: cleanPhone, 
      isValid,
      originalPhone: phone
    });
    
    return isValid;
  };

  const validatePassword = (password: string): { isValid: boolean; message: string } => {
    if (password.length < 6) {
      authLogger.debug('Password validation failed - too short', { length: password.length });
      return {
        isValid: false,
        message: 'הסיסמה חייבת להכיל לפחות 6 תווים'
      };
    }

    authLogger.debug('Password validation passed', { length: password.length });
    return {
      isValid: true,
      message: ''
    };
  };

  const validateRequired = (value: string, fieldName: string): { isValid: boolean; message: string } => {
    const trimmedValue = value.trim();
    const isValid = trimmedValue.length > 0;
    
    authLogger.debug('Required field validation', { 
      fieldName, 
      isValid, 
      hasValue: !!trimmedValue 
    });
    
    return {
      isValid,
      message: isValid ? '' : `נא למלא את ${fieldName}`
    };
  };

  return {
    validateEmail,
    validatePhoneNumber,
    validatePassword,
    validateRequired,
  };
};
