
import { Routes, Route } from 'react-router-dom';
import ContractorHomePage from '@/components/contractor/ContractorHomePage';
import ContractorSidebar from '@/components/ui/ContractorSidebar';

const ContractorDashboard = () => {
  return (
    <div className="min-h-screen bg-gray-50" dir="rtl">
      <ContractorSidebar />
      
      {/* Main content with padding for desktop sidebar */}
      <div className="md:pr-64">
        <main className="p-4 md:p-8">
          <Routes>
            <Route path="/" element={<ContractorHomePage />} />
            <Route path="/projects" element={
              <div className="p-6 text-center">
                <h2 className="text-2xl font-bold">פרויקטים</h2>
                <p className="text-gray-600 mt-2">דף פרויקטים - בפיתוח</p>
              </div>
            } />
            <Route path="/tenants" element={
              <div className="p-6 text-center">
                <h2 className="text-2xl font-bold">דיירים</h2>
                <p className="text-gray-600 mt-2">דף דיירים - בפיתוח</p>
              </div>
            } />
            <Route path="/service-requests" element={
              <div className="p-6 text-center">
                <h2 className="text-2xl font-bold">פניות שירות</h2>
                <p className="text-gray-600 mt-2">דף פניות שירות - בפיתוח</p>
              </div>
            } />
            <Route path="/announcements" element={
              <div className="p-6 text-center">
                <h2 className="text-2xl font-bold">הודעות כלליות</h2>
                <p className="text-gray-600 mt-2">דף הודעות - בפיתוח</p>
              </div>
            } />
            <Route path="/settings" element={
              <div className="p-6 text-center">
                <h2 className="text-2xl font-bold">הגדרות</h2>
                <p className="text-gray-600 mt-2">דף הגדרות - בפיתוח</p>
              </div>
            } />
          </Routes>
        </main>
      </div>
    </div>
  );
};

export default ContractorDashboard;
