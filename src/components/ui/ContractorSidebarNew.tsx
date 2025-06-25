
import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { 
  Home,
  Menu,
  Wrench,
  Users,
  Building2,
  Bell,
  Settings,
  LogOut
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface ContractorSidebarNewProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
}

const ContractorSidebarNew = ({ activeTab, onTabChange }: ContractorSidebarNewProps) => {
  const [open, setOpen] = useState(false);
  const { signOut, profile } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await signOut();
      toast.success('התנתקת בהצלחה');
    } catch (error) {
      toast.error('שגיאה בהתנתקות');
    }
  };

  const tabs = [
    {
      id: "dashboard",
      label: "דף הבית",
      icon: <Home className="h-5 w-5" />,
    },
    {
      id: "service-requests",
      label: "קריאות שירות",
      icon: <Wrench className="h-5 w-5" />,
    },
    {
      id: "tenants",
      label: "דיירים",
      icon: <Users className="h-5 w-5" />,
    },
    {
      id: "projects",
      label: "פרויקטים",
      icon: <Building2 className="h-5 w-5" />,
    },
    {
      id: "messages",
      label: "הודעות",
      icon: <Bell className="h-5 w-5" />,
    },
    {
      id: "settings",
      label: "הגדרות",
      icon: <Settings className="h-5 w-5" />,
    },
  ];

  const handleTabClick = (tabId: string) => {
    onTabChange(tabId);
    setOpen(false);
  };

  return (
    <>
      {/* Desktop Sidebar */}
      <div className="hidden md:flex md:w-64 md:flex-col md:fixed md:inset-y-0 md:right-0 md:bg-white md:border-l md:border-gray-200 md:shadow-sm z-10" dir="rtl">
        <div className="flex flex-col flex-grow pt-5 pb-4 overflow-y-auto">
          {/* Brand */}
          <div className="flex items-center flex-shrink-0 px-4 mb-8">
            <div className="h-10 w-10 bg-blue-600 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-lg">ק</span>
            </div>
            <div className="mr-3 text-right">
              <span className="text-xl font-bold text-gray-900 block">KeyFlow</span>
              <span className="text-sm text-gray-500">לוח בקרה קבלן</span>
            </div>
          </div>

          {/* Navigation */}
          <nav className="mt-4 flex-1 px-2 space-y-2">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => handleTabClick(tab.id)}
                className={cn(
                  "group flex items-center w-full px-3 py-3 text-sm font-medium rounded-lg transition-all duration-200 text-right",
                  activeTab === tab.id
                    ? "bg-blue-50 text-blue-700 shadow-sm border-r-4 border-blue-600"
                    : "text-gray-700 hover:bg-gray-50 hover:text-gray-900"
                )}
              >
                <span className={cn(
                  "ml-3 transition-colors",
                  activeTab === tab.id ? "text-blue-600" : "text-gray-500 group-hover:text-gray-700"
                )}>
                  {tab.icon}
                </span>
                <span className="font-medium">{tab.label}</span>
              </button>
            ))}
          </nav>

          {/* Logout */}
          <div className="flex-shrink-0 px-2 mt-4">
            <Button
              onClick={handleLogout}
              variant="ghost"
              className="group flex items-center w-full px-3 py-3 text-sm font-medium text-red-600 rounded-lg hover:bg-red-50 hover:text-red-700 transition-all duration-200"
            >
              <LogOut className="h-5 w-5 ml-3" />
              <span className="font-medium">התנתק</span>
            </Button>
          </div>
        </div>
      </div>

      {/* Mobile Sidebar */}
      <div className="md:hidden">
        <Sheet open={open} onOpenChange={setOpen}>
          <SheetTrigger asChild>
            <Button variant="ghost" size="sm" className="fixed top-4 right-4 z-50 bg-white shadow-md">
              <Menu className="h-6 w-6" />
            </Button>
          </SheetTrigger>
          <SheetContent side="right" className="w-80 p-0" dir="rtl">
            <div className="flex flex-col h-full">
              {/* Mobile Brand */}
              <div className="flex items-center p-6 border-b border-gray-200">
                <div className="h-10 w-10 bg-blue-600 rounded-lg flex items-center justify-center">
                  <span className="text-white font-bold text-lg">ק</span>
                </div>
                <div className="mr-3 text-right">
                  <span className="text-xl font-bold text-gray-900 block">KeyFlow</span>
                  <span className="text-sm text-gray-500">לוח בקרה קבלן</span>
                </div>
              </div>

              {/* Mobile Navigation */}
              <nav className="flex-1 px-4 py-4 space-y-2">
                {tabs.map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => handleTabClick(tab.id)}
                    className={cn(
                      "group flex items-center w-full px-3 py-3 text-sm font-medium rounded-lg transition-all duration-200 text-right",
                      activeTab === tab.id
                        ? "bg-blue-50 text-blue-700 shadow-sm border-r-4 border-blue-600"
                        : "text-gray-700 hover:bg-gray-50 hover:text-gray-900"
                    )}
                  >
                    <span className={cn(
                      "ml-3 transition-colors",
                      activeTab === tab.id ? "text-blue-600" : "text-gray-500 group-hover:text-gray-700"
                    )}>
                      {tab.icon}
                    </span>
                    <span className="font-medium">{tab.label}</span>
                  </button>
                ))}
              </nav>

              {/* Mobile Logout */}
              <div className="p-4 border-t border-gray-200">
                <Button
                  onClick={handleLogout}
                  variant="ghost"
                  className="group flex items-center w-full px-3 py-3 text-sm font-medium text-red-600 rounded-lg hover:bg-red-50 hover:text-red-700 transition-all duration-200"
                >
                  <LogOut className="h-5 w-5 ml-3" />
                  <span className="font-medium">התנתק</span>
                </Button>
              </div>
            </div>
          </SheetContent>
        </Sheet>
      </div>
    </>
  );
};

export default ContractorSidebarNew;
