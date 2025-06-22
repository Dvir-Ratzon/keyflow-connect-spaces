
import { Routes, Route } from 'react-router-dom';
import { SidebarProvider, SidebarInset, SidebarTrigger } from '@/components/ui/sidebar';
import { AppSidebar } from '@/components/ui/app-sidebar';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import ContractorHomePage from '@/components/contractor/ContractorHomePage';

const ContractorDashboard = () => {
  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full" dir="rtl">
        <AppSidebar />
        <SidebarInset>
          <header className="flex h-16 shrink-0 items-center gap-2 px-4 border-b">
            <SidebarTrigger className="ml-auto" />
            <Separator orientation="vertical" className="mr-2 h-4" />
            <div className="text-lg font-semibold">
              לוח בקרה - קבלן
            </div>
          </header>
          
          <main className="flex-1">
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
        </SidebarInset>
      </div>
    </SidebarProvider>
  );
};

export default ContractorDashboard;
