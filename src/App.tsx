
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
  const [isPasswordRecovery, setIsPasswordRecovery] = useState(false);

  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event) => {
      console.log("Auth event:", event);
      if (event === "PASSWORD_RECOVERY") {
        console.log("Password recovery event detected");
        setIsPasswordRecovery(true);
      } else if (event === "SIGNED_OUT") {
        setIsPasswordRecovery(false);
      }
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    console.log("=== APP ROUTES DEBUG ===");
    console.log("Current URL:", window.location.href);
    console.log("Current pathname:", window.location.pathname);
    console.log("Hash:", window.location.hash);
    console.log("Search:", window.location.search);
    console.log("User ID:", user?.id);
    console.log("Profile role:", profile?.role);
    console.log("Loading state:", loading);
    console.log("Is password recovery:", isPasswordRecovery);
    console.log("=======================");
  }, [user, profile, loading, isPasswordRecovery]);

  if (loading) {
    console.log("⏳ AUTH LOADING - Showing spinner");
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  console.log("👤 User authentication status:", !!user);

  const isOnResetPasswordPage = location.pathname === "/reset-password";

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

      {/* Don't redirect during password recovery */}
      <Route path="/auth" element={
        (isOnResetPasswordPage || isPasswordRecovery) ? <ResetPassword /> : <Navigate to={getDefaultRedirect()} replace />
      } />
      <Route path="/signup-contractor" element={
        (isOnResetPasswordPage || isPasswordRecovery) ? <ResetPassword /> : <Navigate to={getDefaultRedirect()} replace />
      } />
      <Route path="/login-contractor" element={
        (isOnResetPasswordPage || isPasswordRecovery) ? <ResetPassword /> : <Navigate to={getDefaultRedirect()} replace />
      } />
      <Route path="/forgot-password" element={
        (isOnResetPasswordPage || isPasswordRecovery) ? <ResetPassword /> : <Navigate to={getDefaultRedirect()} replace />
      } />

      <Route path="/" element={
        (isOnResetPasswordPage || isPasswordRecovery) ? <ResetPassword /> : <Navigate to={getDefaultRedirect()} replace />
      } />
      <Route path="*" element={
        (isOnResetPasswordPage || isPasswordRecovery) ? <ResetPassword /> : <Navigate to={getDefaultRedirect()} replace />
      } />
    </Routes>
  );
};


  useEffect(() => {
    console.log("=== APP ROUTES DEBUG ===");
    console.log("Current URL:", window.location.href);
    console.log("Current pathname:", window.location.pathname);
    console.log("Hash:", window.location.hash);
    console.log("Search:", window.location.search);
    console.log("User ID:", user?.id);
    console.log("Profile role:", profile?.role);
    console.log("Loading state:", loading);
    console.log("Is password recovery:", isPasswordRecovery);
    console.log("=======================");
  }, [user, profile, loading, isPasswordRecovery]);

  // Show loading state while auth is initializing
  if (loading) {
    console.log("⏳ AUTH LOADING - Showing spinner");
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  console.log("👤 User authentication status:", !!user);

  // Check if user is on reset-password page to prevent unwanted redirects
  const isOnResetPasswordPage = location.pathname === "/reset-password";

  // Handle unauthenticated users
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

  // Handle authenticated users
  return (
    <Routes>
      {/* Reset password route - ALWAYS accessible, even when authenticated */}
      <Route path="/reset-password" element={<ResetPassword />} />
      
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
      
      {/* Auth routes - redirect authenticated users to their dashboard unless on reset-password or during password recovery */}
      <Route path="/auth" element={
        (isOnResetPasswordPage || isPasswordRecovery) ? <ResetPassword /> : <Navigate to={getDefaultRedirect()} replace />
      } />
      <Route path="/signup-contractor" element={
        (isOnResetPasswordPage || isPasswordRecovery) ? <ResetPassword /> : <Navigate to={getDefaultRedirect()} replace />
      } />
      <Route path="/login-contractor" element={
        (isOnResetPasswordPage || isPasswordRecovery) ? <ResetPassword /> : <Navigate to={getDefaultRedirect()} replace />
      } />
      <Route path="/forgot-password" element={
        (isOnResetPasswordPage || isPasswordRecovery) ? <ResetPassword /> : <Navigate to={getDefaultRedirect()} replace />
      } />
      
      {/* Default redirects - don't redirect if on reset-password page or during password recovery */}
      <Route path="/" element={
        (isOnResetPasswordPage || isPasswordRecovery) ? <ResetPassword /> : <Navigate to={getDefaultRedirect()} replace />
      } />
      <Route path="*" element={
        (isOnResetPasswordPage || isPasswordRecovery) ? <ResetPassword /> : <Navigate to={getDefaultRedirect()} replace />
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
