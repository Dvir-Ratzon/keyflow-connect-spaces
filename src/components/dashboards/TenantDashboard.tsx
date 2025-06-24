
import { Routes, Route } from 'react-router-dom';
import TenantHomePage from '@/components/tenant/TenantHomePage';
import TenantServiceRequestsPage from '@/components/tenant/TenantServiceRequestsPage';
import TenantAnnouncementsPage from '@/components/tenant/TenantAnnouncementsPage';
import TenantProfilePage from '@/components/tenant/TenantProfilePage';
import TenantSettingsPage from '@/components/tenant/TenantSettingsPage';

const TenantDashboard = () => {
  return (
    <Routes>
      <Route path="/" element={<TenantHomePage />} />
      <Route path="/service-requests" element={<TenantServiceRequestsPage />} />
      <Route path="/announcements" element={<TenantAnnouncementsPage />} />
      <Route path="/profile" element={<TenantProfilePage />} />
      <Route path="/settings" element={<TenantSettingsPage />} />
    </Routes>
  );
};

export default TenantDashboard;
