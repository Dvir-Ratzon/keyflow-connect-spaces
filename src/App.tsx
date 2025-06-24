import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from 'sonner';
import { AuthProvider, useAuth } from '@/hooks/useAuth';

// Pages
import Auth from '@/pages/Auth';
import ResetPassword from '@/pages/ResetPassword';
import ContractorLogin from '@/pages/ContractorLogin';
import ContractorSignup from '@/pages/ContractorSignup';
import NotFound from '@/pages/NotFound';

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
  const location = useLocation();  // SIMPLE RULE: If URL contains reset tokens OR on reset-password path, show reset page
  const currentUrl = window.location.href;
  const currentHash = window.location.hash;
  const shouldShowReset =
    location.pathname === '/reset-password' ||
    currentUrl.includes('access_token') ||
    currentUrl.includes('type=recovery') ||
    currentUrl.includes('recovery') ||
    currentHash.includes('access_token');

  console.log('=== APP ROUTES DEBUG ===');
  console.log('Current path:', location.pathname);
  console.log('Current URL:', currentUrl);
  console.log('Current hash:', currentHash);
  console.log('Should show reset:', shouldShowReset);
  console.log('User authenticated:', !!user);
  console.log('Profile role:', profile?.role);
  console.log('Loading:', loading);

  // Debug specific path checking
  if (location.pathname === '/reset-password') {
    console.log('✅ PATH MATCH: /reset-password detected');
  }
  if (currentHash.includes('access_token')) {
    console.log('✅ HASH MATCH: access_token in hash');
  }
  if (currentUrl.includes('type=recovery')) {
    console.log('✅ URL MATCH: type=recovery in URL');
  }

  console.log('========================');
  // ALWAYS check for reset password first, regardless of auth state
  if (shouldShowReset) {
    console.log('🔑 Showing reset password page');
    return (
      <Routes>
        <Route path="*" element={<ResetPassword />} />
      </Routes>
    );
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }  // Not authenticated - show auth pages
  if (!user) {
    return (
      <Routes>
        <Route path="/auth" element={<Auth />} />
        <Route path="/signup-contractor" element={<ContractorSignup />} />
        <Route path="/login-contractor" element={<ContractorLogin />} />
        <Route path="*" element={<Navigate to="/auth" replace />} />
      </Routes>
    );
  }

  // Authenticated - show dashboards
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
  }; return (
    <Routes>
      <Route path="/contractor/*" element={<ContractorDashboard />} />
      <Route path="/tenant/*" element={<TenantDashboard />} />
      <Route path="/admin/*" element={<AdminDashboard />} />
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
