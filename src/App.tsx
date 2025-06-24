
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from 'sonner';
import { AuthProvider } from '@/hooks/useAuth';

// Protected Route Components
import { TenantProtectedRoute, ContractorProtectedRoute, AdminProtectedRoute } from '@/components/auth/ProtectedRoute';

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
      refetchOnWindowFocus: false, // Prevent unnecessary refetches
    },
  },
});

const AppRoutes = () => {
  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/auth" element={<Auth />} />
      <Route path="/login-contractor" element={<ContractorLogin />} />
      <Route path="/signup-contractor" element={<ContractorSignup />} />
      <Route path="/reset-password" element={<ResetPassword />} />
      
      {/* Protected Routes with Role-Based Access */}
      <Route path="/tenant/*" element={
        <TenantProtectedRoute>
          <TenantDashboard />
        </TenantProtectedRoute>
      } />
      
      <Route path="/contractor/*" element={
        <ContractorProtectedRoute>
          <ContractorDashboard />
        </ContractorProtectedRoute>
      } />
      
      <Route path="/admin/*" element={
        <AdminProtectedRoute>
          <AdminDashboard />
        </AdminProtectedRoute>
      } />
      
      {/* Shared authenticated routes */}
      <Route path="/change-password" element={<ChangePassword />} />
      
      {/* Root redirect to appropriate auth */}
      <Route path="/" element={<Navigate to="/auth" replace />} />
      
      {/* 404 for all other routes */}
      <Route path="*" element={<NotFound />} />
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
