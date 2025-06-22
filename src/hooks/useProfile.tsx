
import { useAuth } from '@/hooks/useAuth';

export const useProfile = () => {
  const { profile, loading } = useAuth();
  
  return {
    profile,
    isLoading: loading
  };
};
