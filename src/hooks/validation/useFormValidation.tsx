
import { 
  validateEmail as secureValidateEmail, 
  validatePhone, 
  validatePassword as secureValidatePassword, 
  validateName,
  sanitizeInput 
} from '@/utils/security';

export const useFormValidation = () => {
  const validatePhoneNumber = (phoneNumber: string) => {
    const sanitized = sanitizeInput(phoneNumber);
    return validatePhone(sanitized);
  };

  const validateEmail = (email: string) => {
    const sanitized = sanitizeInput(email);
    return secureValidateEmail(sanitized);
  };

  const validatePassword = (password: string) => {
    const result = secureValidatePassword(password);
    return result.isValid;
  };

  const validateFullName = (fullName: string) => {
    const sanitized = sanitizeInput(fullName);
    return validateName(sanitized);
  };

  const getPasswordErrors = (password: string) => {
    return secureValidatePassword(password).errors;
  };

  return {
    validatePhoneNumber,
    validateEmail,
    validatePassword,
    validateFullName,
    getPasswordErrors,
    sanitizeInput
  };
};
