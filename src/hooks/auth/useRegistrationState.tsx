
import { useState } from 'react';

export const useRegistrationState = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [projectCode, setProjectCode] = useState('');
  const [codeError, setCodeError] = useState('');
  const [codeValidated, setCodeValidated] = useState(false);

  const resetForm = () => {
    setEmail('');
    setPassword('');
    setFullName('');
    setPhone('');
    setProjectCode('');
    setCodeError('');
    setCodeValidated(false);
  };

  return {
    email,
    setEmail,
    password,
    setPassword,
    fullName,
    setFullName,
    phone,
    setPhone,
    projectCode,
    setProjectCode,
    codeError,
    setCodeError,
    codeValidated,
    setCodeValidated,
    resetForm
  };
};
