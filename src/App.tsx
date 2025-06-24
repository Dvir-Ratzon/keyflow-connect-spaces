
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from 'sonner';
import { AuthProvider, useAuth } from '@/hooks/useAuth';

// Pages
import Auth from '@/pages/Auth';
import ContractorLogin from '@/pages/ContractorLogin';
import ContractorSignup from '@/pages/ContractorSignup';
import NotFound from '@/pages/NotFound';
import ChangePassword from '@/pages/ChangePassword';
import ResetPassword from '@/pages/ResetPassword';

// Dashboards
import TenantDashboard from '@/components/dashboards/TenantDashboard';
import ContractorDashboard from '@/components/dashboards/ContractorDashboard';
import AdminDashboard from '@/components/dashboards/AdminDashboard';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5, // 5 minutes
      retry: false,
    },
  },
});

const AppRoutes = () => {
  const { user, profile, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  // Not authenticated - show public routes
  if (!user) {
    return (
      <Routes>
        <Route path="/auth" element={<Auth />} />
        <Route path="/login-contractor" element={<ContractorLogin />} />
        <Route path="/signup-contractor" element={<ContractorSignup />} />
        <Route path="/reset-password" element={<ResetPassword />} />
        <Route path="/" element={<Navigate to="/auth" replace />} />
        <Route path="*" element={<Navigate to="/auth" replace />} />
      </Routes>
    );
  }

  // Authenticated - show role-based protected routes
  return (
    <Routes>
      {/* Tenant Protected Routes */}
      {profile?.role === 'tenant' && (
        <Route path="/tenant/*" element={<TenantDashboard />} />
      )}
      
      {/* Contractor Protected Routes */}
      {profile?.role === 'contractor' && (
        <Route path="/contractor/*" element={<ContractorDashboard />} />
      )}
      
      {/* Admin Protected Routes */}
      {profile?.role === 'admin' && (
        <Route path="/admin/*" element={<AdminDashboard />} />
      )}
      
      {/* Shared authenticated routes */}
      <Route path="/change-password" element={<ChangePassword />} />
      
      {/* Role-based default redirects */}
      <Route path="/" element={
        <Navigate to={
          profile?.role === 'contractor' ? '/contractor' :
          profile?.role === 'admin' ? '/admin' :
          '/tenant'
        } replace />
      } />
      
      {/* Catch-all redirect to appropriate dashboard */}
      <Route path="*" element={
        <Navigate to={
          profile?.role === 'contractor' ? '/contractor' :
          profile?.role === 'admin' ? '/admin' :
          '/tenant'
        } replace />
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
