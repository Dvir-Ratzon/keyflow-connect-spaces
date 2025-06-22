
import { Routes, Route } from 'react-router-dom';
import ContractorHomePage from '@/components/contractor/ContractorHomePage';
import ContractorSidebar from '@/components/ui/ContractorSidebar';

const ContractorDashboard = () => {
  return (
    <div className="min-h-screen bg-gray-50" dir="rtl">
      <ContractorSidebar />
      
      {/* Main content with proper RTL padding for desktop sidebar */}
      <div className="md:pr-64">
        <main className="p-4 md:p-8">
          <Routes>
            <Route path="/" element={<ContractorHomePage />} />
            <Route path="/projects" element={
              <div className="p-6 text-center">
                <h2 className="text-2xl font-bold text-right">פרויקטים</h2>
                <p className="text-gray-600 mt-2 text-right">דף פרויקטים - בפיתוח</p>
              </div>
            } />
            <Route path="/tenants" element={
              <div className="p-6 text-center">
                <h2 className="text-2xl font-bold text-right">דיירים</h2>
                <p className="text-gray-600 mt-2 text-right">דף דיירים - בפיתוח</p>
              </div>
            } />
            <Route path="/service-requests" element={
              <div className="p-6 text-center">
                <h2 className="text-2xl font-bold text-right">פניות שירות</h2>
                <p className="text-gray-600 mt-2 text-right">דף פניות שירות - בפיתוח</p>
              </div>
            } />
            <Route path="/announcements" element={
              <div className="p-6 text-center">
                <h2 className="text-2xl font-bold text-right">הודעות כלליות</h2>
                <p className="text-gray-600 mt-2 text-right">דף הודעות - בפיתוח</p>
              </div>
            } />
            <Route path="/settings" element={
              <div className="p-6 text-center">
                <h2 className="text-2xl font-bold text-right">הגדרות</h2>
                <p className="text-gray-600 mt-2 text-right">דף הגדרות - בפיתוח</p>
              </div>
            } />
          </Routes>
        </main>
      </div>
    </div>
  );
};

export default ContractorDashboard;
