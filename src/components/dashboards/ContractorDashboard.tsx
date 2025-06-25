
import { useState } from 'react';
import ContractorSidebarNew from '@/components/ui/ContractorSidebarNew';
import DashboardTab from '@/components/contractor/dashboard/DashboardTab';
import ServiceRequestsTab from '@/components/contractor/dashboard/ServiceRequestsTab';
import TenantsTab from '@/components/contractor/dashboard/TenantsTab';
import ContractorProjectsPage from '@/components/contractor/ContractorProjectsPage';
import ContractorAnnouncementsPage from '@/components/contractor/ContractorAnnouncementsPage';
import ContractorSettingsPage from '@/components/contractor/ContractorSettingsPage';

const ContractorDashboard = () => {
  const [activeTab, setActiveTab] = useState('dashboard');

  const renderTabContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return <DashboardTab onTabChange={setActiveTab} />;
      case 'service-requests':
        return <ServiceRequestsTab />;
      case 'tenants':
        return <TenantsTab />;
      case 'projects':
        return <ContractorProjectsPage />;
      case 'messages':
        return <ContractorAnnouncementsPage />;
      case 'settings':
        return <ContractorSettingsPage />;
      default:
        return <DashboardTab onTabChange={setActiveTab} />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50" dir="rtl">
      <ContractorSidebarNew activeTab={activeTab} onTabChange={setActiveTab} />
      
      {/* Main content with proper RTL padding for desktop sidebar */}
      <div className="md:pr-64">
        <main className="min-h-screen">
          {renderTabContent()}
        </main>
      </div>
    </div>
  );
};

export default ContractorDashboard;
