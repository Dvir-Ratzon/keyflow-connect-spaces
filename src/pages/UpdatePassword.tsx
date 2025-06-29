
import { useUpdatePassword } from '@/hooks/useUpdatePassword';
import { UpdatePasswordLoading } from '@/components/update-password/UpdatePasswordLoading';
import { UpdatePasswordError } from '@/components/update-password/UpdatePasswordError';
import { UpdatePasswordSuccess } from '@/components/update-password/UpdatePasswordSuccess';
import { UpdatePasswordForm } from '@/components/update-password/UpdatePasswordForm';

const UpdatePassword = () => {
  const {
    isLoading,
    isUpdating,
    error,
    success,
    isValidToken,
    updatePassword,
  } = useUpdatePassword();

  if (isLoading) {
    return <UpdatePasswordLoading />;
  }

  if (!isValidToken && error) {
    return <UpdatePasswordError error={error} />;
  }

  if (success) {
    return <UpdatePasswordSuccess />;
  }

  return (
    <UpdatePasswordForm
      onSubmit={updatePassword}
      isUpdating={isUpdating}
      error={error}
    />
  );
};

export default UpdatePassword;
