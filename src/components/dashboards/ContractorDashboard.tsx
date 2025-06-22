
import { Routes, Route } from 'react-router-dom';
import ContractorHomePage from '@/components/contractor/ContractorHomePage';
import ContractorSidebar from '@/components/ui/ContractorSidebar';
import ContractorProjectsPage from '@/components/contractor/ContractorProjectsPage';
import ContractorTenantsPage from '@/components/contractor/ContractorTenantsPage';
import ContractorServiceRequestsPage from '@/components/contractor/ContractorServiceRequestsPage';
import ContractorAnnouncementsPage from '@/components/contractor/ContractorAnnouncementsPage';
import ContractorSettingsPage from '@/components/contractor/ContractorSettingsPage';

const ContractorDashboard = () => {
  return (
    <div className="min-h-screen bg-gray-50" dir="rtl">
      <ContractorSidebar />
      
      {/* Main content with proper RTL padding for desktop sidebar */}
      <div className="md:pr-64">
        <main className="p-4 md:p-8">
          <Routes>
            <Route path="/" element={<ContractorHomePage />} />
            <Route path="/projects" element={<ContractorProjectsPage />} />
            <Route path="/tenants" element={<ContractorTenantsPage />} />
            <Route path="/service-requests" element={<ContractorServiceRequestsPage />} />
            <Route path="/announcements" element={<ContractorAnnouncementsPage />} />
            <Route path="/settings" element={<ContractorSettingsPage />} />
          </Routes>
        </main>
      </div>
    </div>
  );
};

export default ContractorDashboard;
