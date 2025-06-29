
import { useResetPassword } from '@/hooks/useResetPassword';
import { ResetPasswordSuccess } from '@/components/reset-password/ResetPasswordSuccess';
import { ResetPasswordLoading } from '@/components/reset-password/ResetPasswordLoading';
import { ResetPasswordError } from '@/components/reset-password/ResetPasswordError';
import { ResetPasswordForm } from '@/components/reset-password/ResetPasswordForm';

const ResetPassword = () => {
  const {
    password,
    setPassword,
    confirmPassword,
    setConfirmPassword,
    showPassword,
    setShowPassword,
    showConfirmPassword,
    setShowConfirmPassword,
    loading,
    error,
    success,
    isValidSession,
    isCheckingSession,
    tokenError,
    handleSubmit,
    handleRequestNewLink,
    navigate
  } = useResetPassword();

  if (success) {
    return <ResetPasswordSuccess onNavigateToAuth={() => navigate('/auth')} />;
  }

  if (isCheckingSession) {
    return <ResetPasswordLoading />;
  }

  if (tokenError) {
    return (
      <ResetPasswordError
        error={error}
        onRequestNewLink={handleRequestNewLink}
        onNavigateToAuth={() => navigate('/auth')}
      />
    );
  }

  return (
    <ResetPasswordForm
      password={password}
      setPassword={setPassword}
      confirmPassword={confirmPassword}
      setConfirmPassword={setConfirmPassword}
      showPassword={showPassword}
      setShowPassword={setShowPassword}
      showConfirmPassword={showConfirmPassword}
      setShowConfirmPassword={setShowConfirmPassword}
      loading={loading}
      error={error}
      isValidSession={isValidSession}
      onSubmit={handleSubmit}
      onNavigateToAuth={() => navigate('/auth')}
      onRequestNewLink={handleRequestNewLink}
    />
  );
};

export default ResetPassword;
