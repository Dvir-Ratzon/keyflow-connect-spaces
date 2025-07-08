
import React from 'react';
import { BrowserRouter as Router, Route, Routes, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthProvider, useAuth } from './hooks/useAuth';
import { useDynamicFavicon } from './hooks/useDynamicFavicon';
import Auth from './pages/Auth';
import ContractorLogin from './pages/ContractorLogin';
import ContractorSignup from './pages/ContractorSignup';
import ForgotPassword from './pages/ForgotPassword';
import UpdatePassword from './pages/UpdatePassword';
import ChangePassword from './pages/ChangePassword';
import { ProtectedRoute } from './components/auth/ProtectedRoute';
import ContractorDashboard from './components/dashboards/ContractorDashboard';
import TenantDashboard from './components/dashboards/TenantDashboard';
import AdminDashboard from './components/dashboards/AdminDashboard';

// Create a client
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000, // 5 minutes
      retry: 1,
    },
  },
});

// App content component that uses the favicon hook
const AppContent = () => {
  useDynamicFavicon(); // Apply dynamic favicon based on user context

  return (
    <div className="min-h-screen bg-gray-50">
      <Routes>
        <Route path="/auth" element={<Auth />} />
        <Route path="/login" element={<Auth />} />
        <Route path="/register" element={<Auth />} />
        <Route path="/login-contractor" element={<ContractorLogin />} />
        <Route path="/signup-contractor" element={<ContractorSignup />} />
        
        {/* Public password update routes */}
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/update-password" element={<UpdatePassword />} />
        
        {/* Protected change password route */}
        <Route 
          path="/change-password" 
          element={
            <ProtectedRoute>
              <ChangePassword />
            </ProtectedRoute>
          } 
        />

        <Route
          path="/contractor/*"
          element={
            <ProtectedRoute requiredRole="contractor">
              <ContractorDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/tenant/*"
          element={
            <ProtectedRoute requiredRole="tenant">
              <TenantDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/*"
          element={
            <ProtectedRoute requiredRole="admin">
              <AdminDashboard />
            </ProtectedRoute>
          }
        />

        {/* Root path with smart redirect */}
        <Route path="/" element={<RootRedirect />} />
      </Routes>
    </div>
  );
};

// Root redirect component
const RootRedirect = () => {
  const { user, profile, loading, authChecked, isSigningOut } = useAuth();

  console.log('🏠 RootRedirect - Auth state:', {
    loading,
    authChecked,
    hasUser: !!user,
    profileRole: profile?.role,
    isSigningOut
  });

  // Show loading during sign out - let signOut handle the redirect completely
  if (isSigningOut) {
    console.log('🚪 RootRedirect: Sign out in progress, showing loading...');
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-2 text-gray-600">מתנתק...</p>
        </div>
      </div>
    );
  }

  if (!authChecked || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-2 text-gray-600">טוען...</p>
        </div>
      </div>
    );
  }

  // Only redirect to /auth if NOT in sign out process
  if (!user || !profile) {
    console.log('🔄 RootRedirect: No user, redirecting to auth');
    return <Navigate to="/auth" replace />;
  }

  // Redirect based on user role
  const redirectPath = profile.role === 'contractor' ? '/contractor' : 
                      profile.role === 'admin' ? '/admin' : '/tenant';
  
  console.log('🔄 RootRedirect: Redirecting to', redirectPath);
  return <Navigate to={redirectPath} replace />;
};

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <Router>
          <AppContent />
        </Router>
      </AuthProvider>
    </QueryClientProvider>
  );
}

export default App;
