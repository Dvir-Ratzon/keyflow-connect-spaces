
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

// Comprehensive function to check if URL contains reset password tokens
const hasResetPasswordTokens = () => {
  const currentUrl = window.location.href;
  const hashParams = new URLSearchParams(window.location.hash.substring(1));
  const searchParams = new URLSearchParams(window.location.search);
  
  // Check for all possible token formats that Supabase might send
  const access_token = hashParams.get('access_token') || searchParams.get('access_token');
  const refresh_token = hashParams.get('refresh_token') || searchParams.get('refresh_token');
  const token_type = hashParams.get('token_type') || searchParams.get('token_type');
  const type = hashParams.get('type') || searchParams.get('type');
  const error = hashParams.get('error') || searchParams.get('error');
  const error_code = hashParams.get('error_code') || searchParams.get('error_code');
  const error_description = hashParams.get('error_description') || searchParams.get('error_description');
  
  // Check if this looks like a Supabase auth callback URL
  const isSupabaseAuthUrl = currentUrl.includes('supabase') || 
                           currentUrl.includes('access_token') || 
                           currentUrl.includes('refresh_token') ||
                           type === 'recovery' ||
                           currentUrl.includes('type=recovery');
  
  console.log('=== COMPREHENSIVE RESET TOKEN CHECK ===');
  console.log('Current URL:', currentUrl);
  console.log('Hash fragment:', window.location.hash);
  console.log('Search params:', window.location.search);
  console.log('Parsed tokens:');
  console.log('  - access_token:', access_token ? 'PRESENT' : 'MISSING');
  console.log('  - refresh_token:', refresh_token ? 'PRESENT' : 'MISSING');
  console.log('  - token_type:', token_type);
  console.log('  - type:', type);
  console.log('  - error:', error);
  console.log('  - error_code:', error_code);
  console.log('  - error_description:', error_description);
  console.log('Is Supabase auth URL:', isSupabaseAuthUrl);
  
  // Determine if this is a reset password flow
  const hasResetTokens = !!(
    access_token ||                    // Primary token for auth
    type === 'recovery' ||            // Explicit recovery type
    (token_type && isSupabaseAuthUrl) // Token type with Supabase URL
  );
  
  console.log('HAS RESET TOKENS:', hasResetTokens);
  console.log('======================================');
  
  return hasResetTokens;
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

  // HIGHEST PRIORITY: Check for reset password tokens FIRST
  // This must happen before any other routing logic
  const hasTokens = hasResetPasswordTokens();
  if (hasTokens) {
    console.log("🔄 RESET PASSWORD TOKENS DETECTED - Bypassing all other logic");
    return (
      <Routes>
        <Route path="/reset-password" element={<ResetPassword />} />
        <Route path="*" element={<Navigate to="/reset-password" replace />} />
      </Routes>
    );
  }

  // PRIORITY 2: Handle explicit reset password path
  if (window.location.pathname === '/reset-password') {
    console.log("🔄 EXPLICIT RESET PASSWORD PATH");
    return (
      <Routes>
        <Route path="/reset-password" element={<ResetPassword />} />
        <Route path="*" element={<Navigate to="/reset-password" replace />} />
      </Routes>
    );
  }

  // PRIORITY 3: Show loading state while auth is initializing
  if (loading) {
    console.log("⏳ AUTH LOADING - Showing spinner");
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
