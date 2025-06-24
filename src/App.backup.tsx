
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

  console.log('=== ROOT HANDLER ===');
  console.log('Current location:', location.pathname, location.search, location.hash);
  console.log('Profile role:', profile?.role);
  console.log('==================');

  // Check if URL contains auth tokens (password reset flow)
  const hasAuthTokens = location.hash.includes('access_token') ||
    location.search.includes('access_token') ||
    location.hash.includes('type=recovery') ||
    location.search.includes('type=recovery') ||
    location.hash.includes('recovery') ||
    location.search.includes('recovery') ||
    location.hash.includes('refresh_token') ||
    location.search.includes('refresh_token');
  if (hasAuthTokens) {
    console.log('🔑 Auth tokens detected in root path, redirecting to reset-password');
    console.log('Tokens found:', {
      hash: location.hash,
      search: location.search,
      hasAccessToken: location.hash.includes('access_token') || location.search.includes('access_token'),
      hasRecovery: location.hash.includes('recovery') || location.search.includes('recovery')
    });
    // Use Navigate instead of window.location.href to avoid page reload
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
  // Check if we're in a password recovery flow (from Supabase redirect) - CHECK WINDOW.LOCATION DIRECTLY
  const currentUrl = window.location.href;
  const urlHasRecoveryTokens =
    currentUrl.includes('access_token') &&
    (currentUrl.includes('type=recovery') || currentUrl.includes('recovery'));

  const localStorageHasFlag = localStorage.getItem('keyflow_password_recovery') === 'true';

  const isPasswordRecoveryFlow = isPasswordRecovery ||
    urlHasRecoveryTokens ||
    localStorageHasFlag ||
    location.hash.includes('type=recovery') ||
    location.search.includes('type=recovery') ||
    location.hash.includes('access_token') ||
    location.search.includes('access_token') ||
    location.hash.includes('recovery') ||
    location.search.includes('recovery') ||
    (session && session.user && session.user.recovery_sent_at) ||
    (session && session.access_token && location.hash.includes(session.access_token));

  console.log('=== APP ROUTES ===');
  console.log('Password recovery detected:', isPasswordRecoveryFlow);
  console.log('URL has recovery tokens:', urlHasRecoveryTokens);
  console.log('localStorage has flag:', localStorageHasFlag);
  console.log('Auth isPasswordRecovery:', isPasswordRecovery);
  console.log('Current path:', location.pathname);
  console.log('Current URL:', currentUrl);
  console.log('Hash:', location.hash);
  console.log('Search:', location.search);
  console.log('Session recovery_sent_at:', session?.user?.recovery_sent_at);
  console.log('User authenticated:', !!user);
  console.log('Profile role:', profile?.role);
  console.log('================');

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }  // Check for password recovery tokens in URL (this overrides all other routing)
  const windowLocation = window.location;
  const hasPasswordRecoveryTokens =
    windowLocation.hash.includes('access_token') ||
    windowLocation.search.includes('access_token') ||
    windowLocation.hash.includes('type=recovery') ||
    windowLocation.search.includes('type=recovery') ||
    windowLocation.hash.includes('recovery') ||
    windowLocation.search.includes('recovery');
  // If we detect password recovery tokens, always show reset password page regardless of auth state
  if (isPasswordRecoveryFlow || urlHasRecoveryTokens) {
    console.log('🔑 Password recovery flow detected, forcing reset-password route');
    console.log('isPasswordRecoveryFlow:', isPasswordRecoveryFlow);
    console.log('urlHasRecoveryTokens:', urlHasRecoveryTokens);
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
  console.log('🚀 App component rendering');
  console.log('Current URL:', window.location.href);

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
