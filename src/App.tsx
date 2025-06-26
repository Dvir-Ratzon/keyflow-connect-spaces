
import React from 'react';
import { BrowserRouter as Router, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './hooks/useAuth';
import Auth from './pages/Auth';
import { ProtectedRoute } from './components/auth/ProtectedRoute';
import ContractorDashboard from './components/dashboards/ContractorDashboard';
import TenantDashboard from './components/dashboards/TenantDashboard';
import AdminDashboard from './components/dashboards/AdminDashboard';
import ActivityLogPage from '@/components/activity/ActivityLogPage';

function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="min-h-screen bg-gray-50">
          <Routes>
            <Route path="/auth" element={<Auth />} />
            <Route path="/login" element={<Auth />} />
            <Route path="/register" element={<Auth />} />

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
            
            <Route
              path="/activity-log"
              element={
                <ProtectedRoute>
                  <ActivityLogPage />
                </ProtectedRoute>
              }
            />

            <Route path="/" element={<Auth />} />
          </Routes>
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;
