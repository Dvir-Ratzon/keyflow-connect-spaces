
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import Auth from '@/pages/Auth';
import { LoadingOverlay } from '@/components/ui/loading-overlay';

export const RecoveryRedirect = () => {
  const [isChecking, setIsChecking] = useState(true);
  const { user, profile, loading, authChecked } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const checkRecoverySession = async () => {
      try {
        console.log('🔍 Checking for recovery session...');
        
        const { data: { session }, error } = await supabase.auth.getSession();
        
        if (error) {
          console.error('Error getting session:', error);
          setIsChecking(false);
          return;
        }

        // Check if this is a recovery session by looking at the URL params
        const urlParams = new URLSearchParams(window.location.search);
        const isRecoveryFlow = urlParams.get('type') === 'recovery' || 
                              window.location.hash.includes('type=recovery');

        console.log('Recovery flow detected:', isRecoveryFlow);
        console.log('Has session:', !!session);

        if (isRecoveryFlow && session) {
          console.log('✅ Recovery session found, redirecting to reset password');
          navigate('/reset-password', { replace: true });
          return;
        }

        // If user is already authenticated, redirect to appropriate dashboard
        if (session?.user && profile) {
          console.log('✅ User authenticated, redirecting to dashboard');
          const redirectPath = profile.role === 'contractor' ? '/contractor' : 
                              profile.role === 'admin' ? '/admin' : '/tenant';
          navigate(redirectPath, { replace: true });
          return;
        }

        setIsChecking(false);
      } catch (error) {
        console.error('Error in recovery check:', error);
        setIsChecking(false);
      }
    };

    // Only check once auth has been initialized
    if (authChecked && !loading) {
      checkRecoverySession();
    }
  }, [navigate, user, profile, loading, authChecked]);

  // Show loading while checking
  if (isChecking || !authChecked || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <LoadingOverlay isLoading={true} message="טוען...">
          <div className="w-64 h-32"></div>
        </LoadingOverlay>
      </div>
    );
  }

  // Show auth page if no recovery session and user not authenticated
  return <Auth />;
};
