
import { Button } from '@/components/ui/button';
import { ArrowRight } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { useNavigate } from 'react-router-dom';

export const BackToSettingsButton = () => {
  const navigate = useNavigate();
  const { profile } = useAuth();

  const handleGoBack = () => {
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

  return (
    <Button
      variant="ghost"
      onClick={handleGoBack}
      className="mb-4 text-gray-600 hover:text-gray-900"
    >
      <ArrowRight className="ml-2 h-4 w-4" />
      חזור להגדרות
    </Button>
  );
};
