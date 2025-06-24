
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';

export const usePasswordChangeNavigation = () => {
  const navigate = useNavigate();
  const { profile } = useAuth();

  const navigateToSettings = () => {
    switch (profile?.role) {
      case 'contractor':
        navigate('/contractor/settings');
        break;
      case 'tenant':
        navigate('/tenant/settings');
        break;
      case 'admin':
        navigate('/admin/settings');
        break;
      default:
        navigate('/');
        break;
    }
  };

  return { navigateToSettings };
};
