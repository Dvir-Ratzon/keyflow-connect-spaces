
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
        
        // Check URL params for recovery type in both search and hash
        const urlParams = new URLSearchParams(window.location.search);
        const hashParams = new URLSearchParams(window.location.hash.substring(1));
        
        const isRecoveryFlow = urlParams.get('type') === 'recovery' || 
                              hashParams.get('type') === 'recovery' ||
                              window.location.hash.includes('type=recovery');

        console.log('Recovery flow detected:', isRecoveryFlow);
        console.log('Hash params:', Object.fromEntries(hashParams.entries()));
        console.log('URL params:', Object.fromEntries(urlParams.entries()));

        // If recovery flow detected, wait a moment for Supabase to process the tokens
        if (isRecoveryFlow) {
          console.log('🔄 Recovery flow detected, waiting for session...');
          
          // Wait a bit for Supabase to process the recovery tokens
          await new Promise(resolve => setTimeout(resolve, 1000));
          
          const { data: { session }, error } = await supabase.auth.getSession();
          
          console.log('Session after recovery check:', !!session);
          console.log('Session error:', error);
          
          if (session) {
            console.log('✅ Recovery session found, redirecting to reset password');
            navigate('/reset-password', { replace: true });
            return;
          } else {
            console.log('⚠️ Recovery flow detected but no session found, redirecting anyway');
            navigate('/reset-password', { replace: true });
            return;
          }
        }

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
