
import React from 'react';
import { BrowserRouter as Router, Route, Routes } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthProvider } from './hooks/useAuth';
import { ErrorBoundary } from './components/ErrorBoundary';
import { RouteDebug } from './components/RouteDebug';
import Auth from './pages/Auth';
import ContractorLogin from './pages/ContractorLogin';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';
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

function App() {
  console.log('🔥 App component rendering');
  
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <Router>
          {/* Debug component - remove in production */}
          {process.env.NODE_ENV === 'development' && <RouteDebug />}
          
          <div className="min-h-screen bg-gray-50">
            <Routes>
              <Route path="/auth" element={<Auth />} />
              <Route path="/login" element={<Auth />} />
              <Route path="/register" element={<Auth />} />
              <Route path="/login-contractor" element={<ContractorLogin />} />
              
              {/* Public password reset routes with error boundary */}
              <Route path="/forgot-password" element={<ForgotPassword />} />
              <Route 
                path="/reset-password" 
                element={
                  <ErrorBoundary>
                    <ResetPassword />
                  </ErrorBoundary>
                } 
              />
              
              {/* Handle direct Supabase verification links */}
              <Route 
                path="/auth/v1/verify" 
                element={
                  <ErrorBoundary>
                    <ResetPassword />
                  </ErrorBoundary>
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

              <Route path="/" element={<Auth />} />
            </Routes>
          </div>
        </Router>
      </AuthProvider>
    </QueryClientProvider>
  );
}

export default App;
