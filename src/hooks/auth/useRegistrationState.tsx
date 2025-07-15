
import { useState } from 'react';
import { authLogger } from '@/utils/logger';

export const useRegistrationState = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [projectCode, setProjectCode] = useState('');
  const [codeError, setCodeError] = useState('');
  const [codeValidated, setCodeValidated] = useState(false);

  const handleSetEmail = (value: string) => {
    authLogger.debug('Email state updated', { hasValue: !!value });
    setEmail(value);
  };

  const handleSetPassword = (value: string) => {
    authLogger.debug('Password state updated', { length: value.length });
    setPassword(value);
  };

  const handleSetFullName = (value: string) => {
    authLogger.debug('Full name state updated', { hasValue: !!value });
    setFullName(value);
  };

  const handleSetPhone = (value: string) => {
    authLogger.debug('Phone state updated', { hasValue: !!value });
    setPhone(value);
  };

  const handleSetProjectCode = (value: string) => {
    authLogger.debug('Project code state updated', { value: value.toUpperCase() });
    setProjectCode(value);
  };

  const handleSetCodeError = (error: string) => {
    authLogger.debug('Code error state updated', { hasError: !!error });
    setCodeError(error);
  };

  const handleSetCodeValidated = (validated: boolean) => {
    authLogger.debug('Code validation state updated', { validated });
    setCodeValidated(validated);
  };

  return {
    email,
    setEmail: handleSetEmail,
    password,
    setPassword: handleSetPassword,
    fullName,
    setFullName: handleSetFullName,
    phone,
    setPhone: handleSetPhone,
    projectCode,
    setProjectCode: handleSetProjectCode,
    codeError,
    setCodeError: handleSetCodeError,
    codeValidated,
    setCodeValidated: handleSetCodeValidated,
  };
};
