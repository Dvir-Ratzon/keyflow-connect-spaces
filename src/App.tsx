import { useEffect, useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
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
  const [isPasswordRecovery, setIsPasswordRecovery] = useState(false);

  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event) => {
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

  const isOnResetPasswordPage = location.pathname === "/reset-password";

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!user && !isPasswordRecovery && !isOnResetPasswordPage) {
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
      <Route path="/auth" element={
        (isOnResetPasswordPage || isPasswordRecovery)
          ? <ResetPassword />
          : <Navigate to={getDefaultRedirect()} replace />
      } />
      <Route path="/signup-contractor" element={
        (isOnResetPasswordPage || isPasswordRecovery)
          ? <ResetPassword />
          : <Navigate to={getDefaultRedirect()} replace />
      } />
      <Route path="/login-contractor" element={
        (isOnResetPasswordPage || isPasswordRecovery)
          ? <ResetPassword />
          : <Navigate to={getDefaultRedirect()} replace />
      } />
      <Route path="/" element={
        (isOnResetPasswordPage || isPasswordRecovery)
          ? <ResetPassword />
          : <Navigate to={getDefaultRedirect()} replace />
      } />
      <Route path="*" element={
        (isOnResetPasswordPage || isPasswordRecovery)
          ? <ResetPassword />
          : <Navigate to={getDefaultRedirect()} replace />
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
