import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { 
  Home, 
  Menu,
  Wrench, 
  MessageSquare, 
  User,
  LogOut,
  FileText,
  Building,
  History,
  Settings
} from 'lucide-react';
import { cn } from '@/lib/utils';

const TenantSidebar = () => {
  const [open, setOpen] = useState(false);
  const { signOut } = useAuth();
  const location = useLocation();

  const handleLogout = async () => {
    try {
      await signOut();
      toast.success('התנתקת בהצלחה');
    } catch (error) {
      toast.error('שגיאה בהתנתקות');
    }
  };

  // Updated links to include all tenant pages
  const links = [
    {
      label: "דף הבית",
      href: "/tenant",
      icon: <Home className="h-5 w-5" />,
    },
    {
      label: "פניות שירות",
      href: "/tenant/service-requests",
      icon: <Wrench className="h-5 w-5" />,
    },
    {
      label: "הודעות",
      href: "/tenant/announcements",
      icon: <MessageSquare className="h-5 w-5" />,
    },
    {
      label: "פרויקטים",
      href: "/tenant/projects",
      icon: <Building className="h-5 w-5" />,
    },
    {
      label: "היסטוריה",
      href: "/tenant/history",
      icon: <History className="h-5 w-5" />,
    },
    {
      label: "מסמכים",
      href: "/tenant/documents",
      icon: <FileText className="h-5 w-5" />,
    },
    {
      label: "פרופיל",
      href: "/tenant/profile",
      icon: <User className="h-5 w-5" />,
    },
    {
      label: "הגדרות",
      href: "/tenant/settings",
      icon: <Settings className="h-5 w-5" />,
    },
  ];

  const isActive = (href: string) => location.pathname === href;

  return (
    <>
      {/* Desktop Sidebar */}
      <div className="hidden md:flex md:w-64 md:flex-col md:fixed md:inset-y-0 md:right-0 md:bg-white md:border-l md:border-gray-200" dir="rtl">
        <div className="flex flex-col flex-grow pt-5 pb-4 overflow-y-auto">
          <div className="flex items-center flex-shrink-0 px-4">
            <div className="h-8 w-8 bg-blue-600 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-sm">ד</span>
            </div>
            <span className="mr-2 text-lg font-semibold text-gray-900">דייר</span>
          </div>
          <nav className="mt-8 flex-1 px-2 space-y-1">
            {links.map((link) => (
              <Link
                key={link.href}
                to={link.href}
                className={cn(
                  "group flex items-center px-2 py-2 text-sm font-medium rounded-md transition-colors",
                  isActive(link.href)
                    ? "bg-blue-100 text-blue-900"
                    : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
                )}
              >
                <span className="ml-3">{link.icon}</span>
                {link.label}
              </Link>
            ))}
          </nav>
          <div className="flex-shrink-0 px-2">
            <Button
              onClick={handleLogout}
              variant="ghost"
              className="group flex items-center w-full px-2 py-2 text-sm font-medium text-red-600 rounded-md hover:bg-red-50"
            >
              <LogOut className="h-5 w-5 ml-3" />
              התנתק
            </Button>
          </div>
        </div>
      </div>

      {/* Mobile Sidebar */}
      <div className="md:hidden">
        <Sheet open={open} onOpenChange={setOpen}>
          <SheetTrigger asChild>
            <Button variant="ghost" size="sm" className="fixed top-4 right-4 z-50">
              <Menu className="h-6 w-6" />
            </Button>
          </SheetTrigger>
          <SheetContent side="right" className="w-80" dir="rtl">
            <div className="flex flex-col h-full">
              <div className="flex items-center mb-8">
                <div className="h-8 w-8 bg-blue-600 rounded-lg flex items-center justify-center">
                  <span className="text-white font-bold text-sm">ד</span>
                </div>
                <span className="mr-2 text-lg font-semibold text-gray-900">דייר</span>
              </div>
              <nav className="flex-1 space-y-2">
                {links.map((link) => (
                  <Link
                    key={link.href}
                    to={link.href}
                    onClick={() => setOpen(false)}
                    className={cn(
                      "group flex items-center px-3 py-2 text-sm font-medium rounded-md transition-colors",
                      isActive(link.href)
                        ? "bg-blue-100 text-blue-900"
                        : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
                    )}
                  >
                    <span className="ml-3">{link.icon}</span>
                    {link.label}
                  </Link>
                ))}
              </nav>
              <div className="pt-4 border-t border-gray-200">
                <Button
                  onClick={handleLogout}
                  variant="ghost"
                  className="group flex items-center w-full px-3 py-2 text-sm font-medium text-red-600 rounded-md hover:bg-red-50"
                >
                  <LogOut className="h-5 w-5 ml-3" />
                  התנתק
                </Button>
              </div>
            </div>
          </SheetContent>
        </Sheet>
      </div>
    </>
  );
};

export default TenantSidebar;
