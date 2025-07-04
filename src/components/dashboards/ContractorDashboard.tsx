
import { Routes, Route } from 'react-router-dom';
import ContractorHomePage from '@/components/contractor/ContractorHomePage';
import ContractorSidebarNew from '@/components/ui/ContractorSidebarNew';
import ContractorProjectsPage from '@/components/contractor/ContractorProjectsPage';
import ContractorServiceRequestsPage from '@/components/contractor/ContractorServiceRequestsPage';
import ContractorMessagesPage from '@/components/contractor/ContractorMessagesPage';
import ContractorSettingsPage from '@/components/contractor/ContractorSettingsPage';
import ContractorBrandingSettings from '@/components/contractor/ContractorBrandingSettings';
import ContractorSubscriptionPage from '@/components/contractor/ContractorSubscriptionPage';
import ContractorContactPage from '@/components/contractor/ContractorContactPage';
import ContractorTenantsPageNew from '@/components/contractor/ContractorTenantsPageNew';

const ContractorDashboard = () => {
  return (
    <div className="min-h-screen bg-gray-50" dir="rtl">
      <ContractorSidebarNew />
      
      {/* Main content with proper RTL padding for desktop sidebar */}
      <div className="lg:pr-64">
        <main className="p-4 lg:p-8">
          <Routes>
            <Route index element={<ContractorHomePage />} />
            <Route path="projects" element={<ContractorProjectsPage />} />
            <Route path="service-requests" element={<ContractorServiceRequestsPage />} />
            <Route path="messages" element={<ContractorMessagesPage />} />
            <Route path="announcements" element={<ContractorMessagesPage />} />
            <Route path="settings" element={<ContractorSettingsPage />} />
            <Route path="branding" element={<ContractorBrandingSettings />} />
            <Route path="subscription" element={<ContractorSubscriptionPage />} />
            <Route path="contact" element={<ContractorContactPage />} />
            <Route path="tenants" element={<ContractorTenantsPageNew />} />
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
