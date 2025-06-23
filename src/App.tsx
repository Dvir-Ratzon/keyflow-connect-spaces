import { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthProvider, useAuth } from '@/hooks/useAuth';
import { Toaster } from '@/components/ui/sonner';
import Auth from '@/pages/Auth';
import ContractorSignup from '@/pages/ContractorSignup';
import ContractorLogin from '@/pages/ContractorLogin';
import ForgotPassword from '@/pages/ForgotPassword';
import ResetPassword from '@/pages/ResetPassword';
import UpdatePassword from '@/pages/UpdatePassword';
import ContractorDashboard from '@/components/dashboards/ContractorDashboard';
import TenantDashboard from '@/components/dashboards/TenantDashboard';
import AdminDashboard from '@/components/dashboards/AdminDashboard';
import { SyncCodesPage } from '@/components/pages/SyncCodesPage';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 1,
      staleTime: 1000 * 60 * 5, // 5 minutes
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

  useEffect(() => {
    console.log("App component mounted");
    console.log("User:", user?.id);
    console.log("Profile:", profile);
  }, [user, profile]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  // Allow update-password and reset-password pages for both authenticated and unauthenticated users
  if (location.pathname === '/update-password' || location.pathname === '/reset-password') {
    return (
      <Routes>
        <Route path="/update-password" element={<UpdatePassword />} />
        <Route path="/reset-password" element={<ResetPassword />} />
        <Route path="*" element={<Navigate to="/auth" replace />} />
      </Routes>
    );
  }

  if (!user) {
    return (
      <Routes>
        <Route path="/auth" element={<Auth />} />
        <Route path="/signup-contractor" element={<ContractorSignup />} />
        <Route path="/login-contractor" element={<ContractorLogin />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password" element={<ResetPassword />} />
        <Route path="/update-password" element={<UpdatePassword />} />
        <Route path="*" element={<Navigate to="/auth" replace />} />
      </Routes>
    );
  }

  // Redirect authenticated users to appropriate dashboard
  const getDashboardRoutes = () => {
    console.log("Determining dashboard for role:", profile?.role);
    switch (profile?.role) {
      case 'contractor':
        return <Route path="/contractor/*" element={<ContractorDashboard />} />;
      case 'tenant':
        return <Route path="/tenant/*" element={<TenantDashboard />} />;
      case 'admin':
        return <Route path="/admin/*" element={<AdminDashboard />} />;
      default:
        return <Route path="/tenant/*" element={<TenantDashboard />} />;
    }
  };

  // Determine the default redirect based on role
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
      {getDashboardRoutes()}
      <Route path="/admin/sync-codes" element={
        profile?.role === 'admin' || profile?.role === 'contractor' ? (
          <SyncCodesPage />
        ) : (
          <Navigate to="/" replace />
        )
      } />
      {/* Allow update-password and reset-password for authenticated users too */}
      <Route path="/update-password" element={<UpdatePassword />} />
      <Route path="/reset-password" element={<ResetPassword />} />
      <Route path="/auth" element={<Navigate to={getDefaultRedirect()} replace />} />
      <Route path="/signup-contractor" element={<Navigate to={getDefaultRedirect()} replace />} />
      <Route path="/login-contractor" element={<Navigate to={getDefaultRedirect()} replace />} />
      <Route path="/forgot-password" element={<Navigate to={getDefaultRedirect()} replace />} />
      <Route path="/" element={<Navigate to={getDefaultRedirect()} replace />} />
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
