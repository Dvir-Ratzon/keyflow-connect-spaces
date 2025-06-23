
import { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthProvider, useAuth } from '@/hooks/useAuth';
import { Toaster } from '@/components/ui/sonner';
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
      staleTime: 1000 * 60 * 5, // 5 minutes
    },
    mutations: {
      onError: (error) => {
        console.error("Global mutation error:", error);
      }
    }
  }
});

// Enhanced function to check if URL contains reset password tokens
const hasResetPasswordTokens = () => {
  const hashParams = new URLSearchParams(window.location.hash.substring(1));
  const searchParams = new URLSearchParams(window.location.search);
  
  // Check both hash and search params for tokens
  const access_token = hashParams.get('access_token') || searchParams.get('access_token');
  const token_type = hashParams.get('token_type') || searchParams.get('token_type');
  const type = hashParams.get('type') || searchParams.get('type');
  
  console.log('=== RESET TOKEN CHECK ===');
  console.log('Current URL:', window.location.href);
  console.log('Hash:', window.location.hash);
  console.log('Search:', window.location.search);
  console.log('Access token present:', !!access_token);
  console.log('Token type:', token_type);
  console.log('Type param:', type);
  console.log('========================');
  
  // Return true if we have an access_token (main requirement for reset)
  return !!access_token || type === 'recovery';
};

const AppRoutes = () => {
  const { user, profile, loading } = useAuth();

  useEffect(() => {
    console.log("=== APP ROUTES DEBUG ===");
    console.log("Current URL:", window.location.href);
    console.log("Current pathname:", window.location.pathname);
    console.log("Hash:", window.location.hash);
    console.log("Search:", window.location.search);
    console.log("User ID:", user?.id);
    console.log("Profile role:", profile?.role);
    console.log("Loading state:", loading);
    console.log("Has reset tokens:", hasResetPasswordTokens());
    console.log("=======================");
  }, [user, profile, loading]);

  // PRIORITY 1: Check for reset password tokens FIRST, regardless of loading state
  if (hasResetPasswordTokens()) {
    console.log("🔄 RESET PASSWORD TOKENS DETECTED - Showing reset password page");
    return (
      <Routes>
        <Route path="/reset-password" element={<ResetPassword />} />
        <Route path="*" element={<Navigate to="/reset-password" replace />} />
      </Routes>
    );
  }

  // PRIORITY 2: Handle explicit reset password path
  if (window.location.pathname === '/reset-password') {
    console.log("🔄 RESET PASSWORD PATH DETECTED");
    return (
      <Routes>
        <Route path="/reset-password" element={<ResetPassword />} />
        <Route path="*" element={<Navigate to="/reset-password" replace />} />
      </Routes>
    );
  }

  // PRIORITY 3: Show loading state
  if (loading) {
    console.log("⏳ APP IS LOADING...");
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  console.log("👤 User authentication status:", !!user);

  // PRIORITY 4: Handle unauthenticated users
  if (!user) {
    console.log("🚫 NO USER - Showing auth routes");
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

  console.log("✅ USER AUTHENTICATED - Role:", profile?.role);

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

  // PRIORITY 5: Handle authenticated users
  return (
    <Routes>
      {/* Dashboard routes based on role */}
      {profile?.role === 'contractor' && <Route path="/contractor/*" element={<ContractorDashboard />} />}
      {profile?.role === 'tenant' && <Route path="/tenant/*" element={<TenantDashboard />} />}
      {profile?.role === 'admin' && <Route path="/admin/*" element={<AdminDashboard />} />}
      {!profile?.role && <Route path="/tenant/*" element={<TenantDashboard />} />}
      
      {/* Admin sync codes page */}
      <Route path="/admin/sync-codes" element={
        profile?.role === 'admin' || profile?.role === 'contractor' ? (
          <SyncCodesPage />
        ) : (
          <Navigate to="/" replace />
        )
      } />
      
      {/* Reset password - allow access for authenticated users too */}
      <Route path="/reset-password" element={<ResetPassword />} />
      
      {/* Auth routes - redirect authenticated users to their dashboard */}
      <Route path="/auth" element={<Navigate to={getDefaultRedirect()} replace />} />
      <Route path="/signup-contractor" element={<Navigate to={getDefaultRedirect()} replace />} />
      <Route path="/login-contractor" element={<Navigate to={getDefaultRedirect()} replace />} />
      <Route path="/forgot-password" element={<Navigate to={getDefaultRedirect()} replace />} />
      
      {/* Default redirects */}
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
