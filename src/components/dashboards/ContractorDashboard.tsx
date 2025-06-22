
import { Routes, Route } from 'react-router-dom';
import { AppSidebar } from '@/components/ui/app-sidebar';
import ContractorHomePage from '@/components/contractor/ContractorHomePage';
import { cn } from '@/lib/utils';

const ContractorDashboard = () => {
  return (
    <div
      className={cn(
        "flex bg-gray-100 dark:bg-neutral-800 w-full mx-auto border border-neutral-200 dark:border-neutral-700",
        "h-screen overflow-hidden"
      )}
      dir="rtl"
    >
      <AppSidebar />
      <main className="flex-1 flex flex-col overflow-hidden">
        <div className="flex-1 p-2 md:p-10 rounded-tl-2xl border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-900 overflow-y-auto">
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
        </div>
      </main>
    </div>
  );
};

export default ContractorDashboard;
