
import { Routes, Route } from 'react-router-dom';
import ContractorHomePage from '@/components/contractor/ContractorHomePage';
import ContractorDashboardHome from '@/components/contractor/ContractorDashboardHome';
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
            <Route index element={<ContractorHomePage />} />
            <Route path="dashboard" element={<ContractorDashboardHome />} />
            <Route path="projects" element={<ContractorProjectsPage />} />
            <Route path="tenants" element={<ContractorTenantsPage />} />
            <Route path="service-requests" element={<ContractorServiceRequestsPage />} />
            <Route path="announcements" element={<ContractorAnnouncementsPage />} />
            <Route path="settings" element={<ContractorSettingsPage />} />
            {/* Catch-all route for 404 within contractor dashboard */}
            <Route path="*" element={
              <div className="text-center py-12" dir="rtl">
                <h2 className="text-2xl font-bold text-gray-900 mb-4">דף לא נמצא</h2>
                <p className="text-gray-600 mb-6">הדף שאתה מחפש לא קיים</p>
                <button 
                  onClick={() => window.location.href = '/contractor'} 
                  className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors"
                >
                  חזור לדף הבית
                </button>
              </div>
            } />
          </Routes>
        </main>
      </div>
    </div>
  );
};

export default ContractorDashboard;
