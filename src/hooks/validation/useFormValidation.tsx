
export const useFormValidation = () => {
  const validatePhoneNumber = (phoneNumber: string) => {
    const trimmedPhone = phoneNumber.trim();
    if (!trimmedPhone) return false;
    
    const phoneRegex = /^(05[0-9]|02|03|04|08|09)-?[0-9]{7}$|^05[0-9]-?[0-9]{7}$/;
    return phoneRegex.test(trimmedPhone.replace(/[-\s]/g, ''));
  };

  const validateEmail = (email: string) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email.trim());
  };

  const validatePassword = (password: string) => {
    return password.length >= 6;
  };

  const validateFullName = (fullName: string) => {
    return fullName.trim().length > 0;
  };

  return {
    validatePhoneNumber,
    validateEmail,
    validatePassword,
    validateFullName
  };
};
