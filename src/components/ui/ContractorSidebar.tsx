// Enhanced contractor sidebar with proper navigation and active state highlighting
import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { 
  Home,
  Menu,
  Building2, 
  Users, 
  Settings,
  Bell, 
  LogOut,
  Wrench,
  LayoutDashboard
} from 'lucide-react';
import { cn } from '@/lib/utils';

const ContractorSidebar = () => {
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

  const handleNavigation = (href: string) => {
    // Check if user is still authenticated before navigation
    if (!profile) {
      toast.error('יש להתחבר מחדש');
      navigate('/auth');
      return;
    }
    
    setOpen(false);
    navigate(href);
  };

  const links = [
    {
      label: "ראשי",
      href: "/contractor/dashboard",
      icon: <LayoutDashboard className="h-5 w-5" />,
    },
    {
      label: "דף הבית",
      href: "/contractor",
      icon: <Home className="h-5 w-5" />,
    },
    {
      label: "פרויקטים",
      href: "/contractor/projects",
      icon: <Building2 className="h-5 w-5" />,
    },
    {
      label: "קריאות שירות",
      href: "/contractor/service-requests",
      icon: <Wrench className="h-5 w-5" />,
    },
    {
      label: "דיירים",
      href: "/contractor/tenants",
      icon: <Users className="h-5 w-5" />,
    },
    {
      label: "הודעות כלליות",
      href: "/contractor/announcements",
      icon: <Bell className="h-5 w-5" />,
    },
    {
      label: "הגדרות",
      href: "/contractor/settings",
      icon: <Settings className="h-5 w-5" />,
    },
  ];

  const isActive = (href: string) => {
    if (href === '/contractor') {
      return location.pathname === '/contractor' || location.pathname === '/contractor/';
    }
    return location.pathname.startsWith(href);
  };

  return (
    <>
      {/* Desktop Sidebar */}
      <div className="hidden md:flex md:w-64 md:flex-col md:fixed md:inset-y-0 md:right-0 md:bg-white md:border-l md:border-gray-200 md:shadow-sm" dir="rtl">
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
            {links.map((link) => (
              <button
                key={link.href}
                onClick={() => handleNavigation(link.href)}
                className={cn(
                  "group flex items-center w-full px-3 py-3 text-sm font-medium rounded-lg transition-all duration-200 text-right",
                  isActive(link.href)
                    ? "bg-blue-50 text-blue-700 shadow-sm border-r-4 border-blue-600"
                    : "text-gray-700 hover:bg-gray-50 hover:text-gray-900"
                )}
              >
                <span className={cn(
                  "ml-3 transition-colors",
                  isActive(link.href) ? "text-blue-600" : "text-gray-500 group-hover:text-gray-700"
                )}>
                  {link.icon}
                </span>
                <span className="font-medium">{link.label}</span>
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
                {links.map((link) => (
                  <button
                    key={link.href}
                    onClick={() => handleNavigation(link.href)}
                    className={cn(
                      "group flex items-center w-full px-3 py-3 text-sm font-medium rounded-lg transition-all duration-200 text-right",
                      isActive(link.href)
                        ? "bg-blue-50 text-blue-700 shadow-sm border-r-4 border-blue-600"
                        : "text-gray-700 hover:bg-gray-50 hover:text-gray-900"
                    )}
                  >
                    <span className={cn(
                      "ml-3 transition-colors",
                      isActive(link.href) ? "text-blue-600" : "text-gray-500 group-hover:text-gray-700"
                    )}>
                      {link.icon}
                    </span>
                    <span className="font-medium">{link.label}</span>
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

export default ContractorSidebar;
