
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
        console.log('Current URL:', window.location.href);
        console.log('URL Hash:', window.location.hash);
        console.log('URL Search:', window.location.search);
        
        // Parse both URL search params and hash fragments
        const urlParams = new URLSearchParams(window.location.search);
        const hashString = window.location.hash.substring(1); // Remove the #
        const hashParams = new URLSearchParams(hashString);
        
        // Check for recovery type and access_token in both places
        const isRecoveryFlow = urlParams.get('type') === 'recovery' || 
                              hashParams.get('type') === 'recovery';
                              
        const hasAccessToken = urlParams.get('access_token') || 
                              hashParams.get('access_token');
        
        const hasRefreshToken = urlParams.get('refresh_token') || 
                               hashParams.get('refresh_token');

        console.log('Recovery flow detected:', isRecoveryFlow);
        console.log('Has access token:', !!hasAccessToken);
        console.log('Has refresh token:', !!hasRefreshToken);

        // If this is a recovery flow with tokens, redirect immediately
        if (isRecoveryFlow && (hasAccessToken || hasRefreshToken)) {
          console.log('🔄 Recovery flow with tokens detected, redirecting to reset password');
          navigate('/reset-password', { replace: true });
          return;
        }

        // If this is a recovery flow without tokens, still try to redirect
        if (isRecoveryFlow) {
          console.log('🔄 Recovery flow detected without tokens, still redirecting');
          navigate('/reset-password', { replace: true });
          return;
        }

        // Check for existing session
        const { data: { session }, error } = await supabase.auth.getSession();
        
        if (error) {
          console.error('Error getting session:', error);
          setIsChecking(false);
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
