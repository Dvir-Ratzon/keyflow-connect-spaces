
import { useState } from 'react';
import { Routes, Route } from 'react-router-dom';
import { Sidebar, SidebarBody, SidebarLink } from '@/components/ui/sidebar';
import { 
  LayoutDashboard, 
  Building, 
  Users, 
  Wrench, 
  MessageSquare, 
  Settings,
  LogOut 
} from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { toast } from 'sonner';
import ContractorHomePage from '@/components/contractor/ContractorHomePage';
import { cn } from '@/lib/utils';

const ContractorDashboard = () => {
  const [open, setOpen] = useState(false);
  const { signOut } = useAuth();

  const handleLogout = async () => {
    try {
      await signOut();
      toast.success('התנתקת בהצלחה');
    } catch (error) {
      toast.error('שגיאה בהתנתקות');
    }
  };

  const links = [
    {
      label: "דף הבית",
      href: "/contractor",
      icon: <LayoutDashboard className="text-neutral-700 dark:text-neutral-200 h-5 w-5 flex-shrink-0" />,
    },
    {
      label: "פרויקטים",
      href: "/contractor/projects",
      icon: <Building className="text-neutral-700 dark:text-neutral-200 h-5 w-5 flex-shrink-0" />,
    },
    {
      label: "דיירים",
      href: "/contractor/tenants",
      icon: <Users className="text-neutral-700 dark:text-neutral-200 h-5 w-5 flex-shrink-0" />,
    },
    {
      label: "פניות שירות",
      href: "/contractor/service-requests",
      icon: <Wrench className="text-neutral-700 dark:text-neutral-200 h-5 w-5 flex-shrink-0" />,
    },
    {
      label: "הודעות כלליות",
      href: "/contractor/announcements",
      icon: <MessageSquare className="text-neutral-700 dark:text-neutral-200 h-5 w-5 flex-shrink-0" />,
    },
    {
      label: "הגדרות",
      href: "/contractor/settings",
      icon: <Settings className="text-neutral-700 dark:text-neutral-200 h-5 w-5 flex-shrink-0" />,
    },
  ];

  return (
    <div
      className={cn(
        "flex flex-col md:flex-row-reverse bg-gray-50 dark:bg-neutral-900 w-full flex-1 border border-neutral-200 dark:border-neutral-700 overflow-hidden min-h-screen"
      )}
      dir="rtl"
    >
      <Sidebar open={open} setOpen={setOpen}>
        <SidebarBody className="justify-between gap-10">
          <div className="flex flex-col flex-1 overflow-y-auto overflow-x-hidden">
            <div className="flex items-center gap-2 py-4 border-b border-neutral-200 dark:border-neutral-700 mb-4">
              <div className="h-8 w-8 bg-blue-600 rounded-lg flex items-center justify-center flex-shrink-0">
                <span className="text-white font-bold text-sm">ק</span>
              </div>
              <span className="font-medium text-neutral-800 dark:text-neutral-200 text-sm">
                לוח בקרה קבלן
              </span>
            </div>
            <div className="flex flex-col gap-2">
              {links.map((link, idx) => (
                <SidebarLink key={idx} link={link} />
              ))}
            </div>
          </div>
          <div className="border-t border-neutral-200 dark:border-neutral-700 pt-4">
            <button
              onClick={handleLogout}
              className="flex items-center gap-2 w-full py-2 px-2 rounded-md hover:bg-neutral-200 dark:hover:bg-neutral-700 transition-colors text-red-600 dark:text-red-400"
            >
              <LogOut className="h-5 w-5 flex-shrink-0" />
              <span className="text-sm">התנתק</span>
            </button>
          </div>
        </SidebarBody>
      </Sidebar>
      
      <div className="flex flex-1 flex-col">
        <main className="flex-1 p-4 md:p-8 bg-white dark:bg-neutral-900">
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
