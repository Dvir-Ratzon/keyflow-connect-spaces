import React from 'react';
import { BrowserRouter as Router, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './hooks/useAuth';
import LoginPage from './components/auth/LoginPage';
import RegisterPage from './components/auth/RegisterPage';
import ProtectedRoute from './components/ProtectedRoute';
import ContractorDashboard from './components/contractor/ContractorDashboard';
import TenantDashboard from './components/tenant/TenantDashboard';
import AdminDashboard from './components/admin/AdminDashboard';
import ProjectDetailsPage from './components/contractor/projects/ProjectDetailsPage';
import CreateProjectPage from './components/contractor/projects/CreateProjectPage';
import EditProjectPage from './components/contractor/projects/EditProjectPage';
import ServiceRequestDetails from './components/contractor/service-requests/ServiceRequestDetails';
import TenantHistoryPage from './components/tenant/TenantHistoryPage';
import AnnouncementsPage from './components/announcements/AnnouncementsPage';
import CreateAnnouncementPage from './components/announcements/CreateAnnouncementPage';
import EditAnnouncementPage from './components/announcements/EditAnnouncementPage';
import ContractorProfilePage from './components/contractor/ContractorProfilePage';
import TenantProfilePage from './components/tenant/TenantProfilePage';
import AdminProfilePage from './components/admin/AdminProfilePage';
import ProjectJoinPage from './components/auth/ProjectJoinPage';
import ActivityLogPage from '@/components/activity/ActivityLogPage';

function App() {
  return (
    <Router>
      <div className="min-h-screen bg-gray-50">
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/join-project" element={<ProjectJoinPage />} />

          <Route
            path="/contractor"
            element={
              <ProtectedRoute roles={['contractor']}>
                <ContractorDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/tenant"
            element={
              <ProtectedRoute roles={['tenant']}>
                <TenantDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin"
            element={
              <ProtectedRoute roles={['admin']}>
                <AdminDashboard />
              </ProtectedRoute>
            }
          />

          <Route
            path="/projects/:projectId"
            element={
              <ProtectedRoute>
                <ProjectDetailsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/projects/create"
            element={
              <ProtectedRoute roles={['contractor']}>
                <CreateProjectPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/projects/edit/:projectId"
            element={
              <ProtectedRoute roles={['contractor']}>
                <EditProjectPage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/service-requests/:requestId"
            element={
              <ProtectedRoute>
                <ServiceRequestDetails />
              </ProtectedRoute>
            }
          />

          <Route
            path="/tenant/history"
            element={
              <ProtectedRoute roles={['tenant']}>
                <TenantHistoryPage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/announcements"
            element={
              <ProtectedRoute>
                <AnnouncementsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/announcements/create"
            element={
              <ProtectedRoute roles={['contractor']}>
                <CreateAnnouncementPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/announcements/edit/:announcementId"
            element={
              <ProtectedRoute roles={['contractor']}>
                <EditAnnouncementPage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/profile/contractor"
            element={
              <ProtectedRoute roles={['contractor']}>
                <ContractorProfilePage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/profile/tenant"
            element={
              <ProtectedRoute roles={['tenant']}>
                <TenantProfilePage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/profile/admin"
            element={
              <ProtectedRoute roles={['admin']}>
                <AdminProfilePage />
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
          
        </Routes>
      </div>
    </Router>
  );
}

export default App;
