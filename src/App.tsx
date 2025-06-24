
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

  // Check if URL contains auth tokens (password reset flow)
  const hasAuthTokens = location.hash.includes('access_token') || location.search.includes('access_token');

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
  const { user, profile, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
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
