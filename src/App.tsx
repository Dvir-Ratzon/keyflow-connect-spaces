
import { useEffect, useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthProvider, useAuth } from '@/hooks/useAuth';
import { Toaster } from '@/components/ui/sonner';
import { supabase } from '@/integrations/supabase/client';
import Index from '@/pages/Index';
import Auth from '@/pages/Auth';
import ContractorSignup from '@/pages/ContractorSignup';
import ContractorLogin from '@/pages/ContractorLogin';
import ForgotPassword from '@/pages/ForgotPassword';
import ResetPassword from '@/pages/ResetPassword';
import ContractorDashboard from '@/components/dashboards/ContractorDashboard';
import TenantDashboard from '@/components/dashboards/TenantDashboard';
import AdminDashboard from '@/components/dashboards/AdminDashboard';
import { SyncCodesPage } from '@/components/pages/SyncCodesPage';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 1,
      staleTime: 1000 * 60 * 5,
    },
    mutations: {
      onError: (error) => {
        console.error("Global mutation error:", error);
      }
    }
  }
});

const AppRoutes = () => {
  const { user, profile, loading } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [isPasswordRecovery, setIsPasswordRecovery] = useState(false);

  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event) => {
      console.log("Auth event:", event);
      if (event === "PASSWORD_RECOVERY") {
        setIsPasswordRecovery(true);
      } else if (event === "SIGNED_OUT") {
        setIsPasswordRecovery(false);
      }
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  // Check for password recovery URL patterns and redirect
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const hash = window.location.hash;
    
    // Check if URL contains recovery parameters
    const isRecoveryUrl = 
      urlParams.get('type') === 'recovery' || 
      hash.includes('access_token=') ||
      hash.includes('type=recovery');
    
    if (isRecoveryUrl && location.pathname !== '/reset-password') {
      console.log("Password recovery URL detected, redirecting to /reset-password");
      navigate('/reset-password', { replace: true });
    }
  }, [location, navigate]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  const isOnResetPasswordPage = location.pathname === "/reset-password";
  
  // Check if current URL is a password recovery URL
  const urlParams = new URLSearchParams(window.location.search);
  const hash = window.location.hash;
  const isRecoveryUrl = 
    urlParams.get('type') === 'recovery' || 
    hash.includes('access_token=') ||
    hash.includes('type=recovery') ||
    isPasswordRecovery;

  if (!user && !isRecoveryUrl) {
    return (
      <Routes>
        <Route path="/auth" element={<Auth />} />
        <Route path="/signup-contractor" element={<ContractorSignup />} />
        <Route path="/login-contractor" element={<ContractorLogin />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password" element={<ResetPassword />} />
        <Route path="*" element={<Navigate to="/auth" replace />} />
      </Routes>
    );
  }

  const getDefaultRedirect = () => {
    switch (profile?.role) {
      case 'contractor':
        return '/contractor';
      case 'tenant':
        return '/tenant';
      case 'admin':
        return '/admin';
      default:
        return '/tenant';
    }
  };

  return (
    <Routes>
      {/* Reset password route - ALWAYS accessible, including for unauthenticated users with recovery URLs */}
      <Route path="/reset-password" element={<ResetPassword />} />
      
      {profile?.role === 'contractor' && <Route path="/contractor/*" element={<ContractorDashboard />} />}
      {profile?.role === 'tenant' && <Route path="/tenant/*" element={<TenantDashboard />} />}
      {profile?.role === 'admin' && <Route path="/admin/*" element={<AdminDashboard />} />}
      {!profile?.role && <Route path="/tenant/*" element={<TenantDashboard />} />}
      
      <Route path="/admin/sync-codes" element={
        profile?.role === 'admin' || profile?.role === 'contractor' ? (
          <SyncCodesPage />
        ) : (
          <Navigate to="/" replace />
        )
      } />
      
      {/* Auth routes - redirect to dashboard unless it's a recovery URL or on reset-password page */}
      <Route path="/auth" element={
        (isOnResetPasswordPage || isRecoveryUrl) ? <ResetPassword /> : <Navigate to={getDefaultRedirect()} replace />
      } />
      <Route path="/signup-contractor" element={
        (isOnResetPasswordPage || isRecoveryUrl) ? <ResetPassword /> : <Navigate to={getDefaultRedirect()} replace />
      } />
      <Route path="/login-contractor" element={
        (isOnResetPasswordPage || isRecoveryUrl) ? <ResetPassword /> : <Navigate to={getDefaultRedirect()} replace />
      } />
      <Route path="/forgot-password" element={
        (isOnResetPasswordPage || isRecoveryUrl) ? <ResetPassword /> : <Navigate to={getDefaultRedirect()} replace />
      } />
      
      <Route path="/" element={
        (isOnResetPasswordPage || isRecoveryUrl) ? <ResetPassword /> : <Navigate to={getDefaultRedirect()} replace />
      } />
      <Route path="*" element={
        (isOnResetPasswordPage || isRecoveryUrl) ? <ResetPassword /> : <Navigate to={getDefaultRedirect()} replace />
      } />
    </Routes>
  );
};

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <Router>
        <AuthProvider>
          <AppRoutes />
          <Toaster position="top-center" dir="rtl" />
        </AuthProvider>
      </Router>
    </QueryClientProvider>
  );
}

export default App;
