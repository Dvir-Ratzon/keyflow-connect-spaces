
import { Routes, Route } from 'react-router-dom';
import TenantHomePage from '@/components/tenant/TenantHomePage';
import TenantProjectsPage from '@/components/tenant/TenantProjectsPage';
import TenantServiceRequestsPage from '@/components/tenant/TenantServiceRequestsPage';
import TenantAnnouncementsPage from '@/components/tenant/TenantAnnouncementsPage';
import TenantHistoryPage from '@/components/tenant/TenantHistoryPage';
import TenantProfilePage from '@/components/tenant/TenantProfilePage';

const TenantDashboard = () => {
  return (
    <Routes>
      <Route path="/" element={<TenantHomePage />} />
      <Route path="/projects" element={<TenantProjectsPage />} />
      <Route path="/service-requests" element={<TenantServiceRequestsPage />} />
      <Route path="/announcements" element={<TenantAnnouncementsPage />} />
      <Route path="/history" element={<TenantHistoryPage />} />
      <Route path="/profile" element={<TenantProfilePage />} />
    </Routes>
  );
};

export default TenantDashboard;
