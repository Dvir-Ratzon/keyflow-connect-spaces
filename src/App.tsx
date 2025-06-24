
import { useEffect, useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthProvider, useAuth } from '@/hooks/useAuth';
import { Toaster } from '@/components/ui/sonner';
import Index from '@/pages/Index';
import Auth from '@/pages/Auth';
import ContractorSignup from '@/pages/ContractorSignup';
import ContractorLogin from '@/pages/ContractorLogin';
import ResetPassword from '@/pages/ResetPassword';
import ContractorDashboard from '@/components/dashboards/ContractorDashboard';
import TenantDashboard from '@/components/dashboards/TenantDashboard';
import AdminDashboard from '@/components/dashboards/AdminDashboard';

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

// Component to handle root path with potential auth tokens
const RootHandler = () => {
  const location = useLocation();
  const { profile } = useAuth();

  console.log('RootHandler - Current location:', location.pathname, location.search, location.hash);

  // Check if URL contains auth tokens (password reset flow)
  const hasAuthTokens = location.hash.includes('access_token') ||
    location.search.includes('access_token') ||
    location.hash.includes('type=recovery') ||
    location.search.includes('type=recovery');

  if (hasAuthTokens) {
    console.log('Auth tokens detected in root path, redirecting to reset-password');
    return <Navigate to="/reset-password" replace />;
  }

  // Normal redirect to dashboard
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

  return <Navigate to={getDefaultRedirect()} replace />;
};

const AppRoutes = () => {
  const { user, profile, loading, session, isPasswordRecovery } = useAuth();
  const location = useLocation();

  // Check if we're in a password recovery flow (from Supabase redirect)
  const isPasswordRecoveryFlow = isPasswordRecovery ||
    location.hash.includes('type=recovery') ||
    location.search.includes('type=recovery') ||
    location.hash.includes('access_token') ||
    location.search.includes('access_token') ||
    (session && session.user && session.user.recovery_sent_at);

  console.log('AppRoutes - Password recovery detected:', isPasswordRecoveryFlow);
  console.log('AppRoutes - Auth isPasswordRecovery:', isPasswordRecovery);
  console.log('AppRoutes - Current path:', location.pathname);
  console.log('AppRoutes - Hash:', location.hash);
  console.log('AppRoutes - Search:', location.search);
  console.log('AppRoutes - Session recovery_sent_at:', session?.user?.recovery_sent_at);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }
  // If we detect password recovery tokens, always show reset password page regardless of auth state
  if (isPasswordRecoveryFlow) {
    console.log('Password recovery flow detected, forcing reset-password route');
    return (
      <Routes>
        <Route path="*" element={<ResetPassword />} />
      </Routes>
    );
  }

  if (!user) {
    return (
      <Routes>
        <Route path="/auth" element={<Auth />} />
        <Route path="/signup-contractor" element={<ContractorSignup />} />
        <Route path="/login-contractor" element={<ContractorLogin />} />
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
      {profile?.role === 'contractor' && <Route path="/contractor/*" element={<ContractorDashboard />} />}
      {profile?.role === 'tenant' && <Route path="/tenant/*" element={<TenantDashboard />} />}
      {profile?.role === 'admin' && <Route path="/admin/*" element={<AdminDashboard />} />}
      {!profile?.role && <Route path="/tenant/*" element={<TenantDashboard />} />}

      <Route path="/reset-password" element={<ResetPassword />} />
      <Route path="/auth" element={<Navigate to={getDefaultRedirect()} replace />} />
      <Route path="/signup-contractor" element={<Navigate to={getDefaultRedirect()} replace />} />
      <Route path="/login-contractor" element={<Navigate to={getDefaultRedirect()} replace />} />      <Route path="/" element={<RootHandler />} />
      <Route path="*" element={<Navigate to={getDefaultRedirect()} replace />} />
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
