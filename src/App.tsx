
import React from 'react';
import { BrowserRouter as Router, Route, Routes } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthProvider } from './hooks/useAuth';
import Auth from './pages/Auth';
import ContractorLogin from './pages/ContractorLogin';
import ResetPassword from './pages/ResetPassword';
import { ProtectedRoute } from './components/auth/ProtectedRoute';
import ContractorDashboard from './components/dashboards/ContractorDashboard';
import TenantDashboard from './components/dashboards/TenantDashboard';
import AdminDashboard from './components/dashboards/AdminDashboard';
import { RecoveryRedirect } from './components/auth/RecoveryRedirect';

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
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <Router>
          <div className="min-h-screen bg-gray-50">
            <Routes>
              {/* Recovery redirect component to handle password reset flow */}
              <Route path="/" element={<RecoveryRedirect />} />
              
              <Route path="/auth" element={<Auth />} />
              <Route path="/login" element={<Auth />} />
              <Route path="/register" element={<Auth />} />
              <Route path="/login-contractor" element={<ContractorLogin />} />
              
              {/* Reset password route - NOT PROTECTED, accessible to anyone with recovery link */}
              <Route path="/reset-password" element={<ResetPassword />} />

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
            </Routes>
          </div>
        </Router>
      </AuthProvider>
    </QueryClientProvider>
  );
}

export default App;
