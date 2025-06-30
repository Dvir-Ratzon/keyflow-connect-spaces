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
  Settings,
  X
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

  // Updated links to include only essential tenant pages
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
      label: "הודעות מהקבלן",
      href: "/tenant/announcements",
      icon: <MessageSquare className="h-5 w-5" />,
    },
    {
      label: "הגדרות פרופיל",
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
            <div className="h-10 w-10 bg-blue-600 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-lg">ד</span>
            </div>
            <span className="mr-2 text-xl font-semibold text-gray-900">דייר</span>
          </div>
          <nav className="mt-10 flex-1 px-2 space-y-2">
            {links.map((link) => (
              <Link
                key={link.href}
                to={link.href}
                className={cn(
                  "group flex items-center px-3 py-3 text-base font-medium rounded-xl transition-colors",
                  isActive(link.href)
                    ? "bg-blue-100 text-blue-900"
                    : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
                )}
              >
                <span className="ml-4">{link.icon}</span>
                {link.label}
              </Link>
            ))}
          </nav>
          <div className="flex-shrink-0 px-2 mt-8">
            <Button
              onClick={handleLogout}
              variant="ghost"
              className="group flex items-center w-full px-3 py-3 text-base font-medium text-red-600 rounded-xl hover:bg-red-50"
            >
              <LogOut className="h-6 w-6 ml-4" />
              התנתק
            </Button>
          </div>
        </div>
      </div>

      {/* Mobile Sidebar */}
      <div className="md:hidden">
        <Sheet open={open} onOpenChange={setOpen}>
          <SheetTrigger asChild>
            <Button variant="ghost" size="lg" className="fixed top-4 right-4 z-50 p-3 bg-white/80 shadow-lg rounded-full border border-gray-200">
              <Menu className="h-8 w-8" />
            </Button>
          </SheetTrigger>
          <div className="fixed inset-0 bg-black/40 z-40" style={{ display: open ? 'block' : 'none' }} onClick={() => setOpen(false)} />
          <SheetContent side="right" className="w-11/12 max-w-xs p-0 bg-white rounded-l-2xl shadow-2xl" dir="rtl" hideDefaultCloseButton={true}>
            <button
              onClick={() => setOpen(false)}
              className="absolute left-4 top-4 z-50 p-2 bg-gray-100 hover:bg-gray-200 rounded-full border border-gray-300"
              aria-label="סגור סרגל צד"
            >
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-6 w-6 text-gray-600">
                <rect x="4" y="4" width="16" height="16" rx="2" />
                <line x1="9" y1="4" x2="9" y2="20" />
              </svg>
            </button>
            <div className="flex flex-col h-full">
              <div className="flex items-center mb-10 px-6 pt-6">
                <div className="h-10 w-10 bg-blue-600 rounded-lg flex items-center justify-center">
                  <span className="text-white font-bold text-lg">ד</span>
                </div>
                <span className="mr-2 text-xl font-semibold text-gray-900">דייר</span>
              </div>
              <nav className="flex-1 space-y-3 px-4">
                {links.map((link) => (
                  <Link
                    key={link.href}
                    to={link.href}
                    onClick={() => setOpen(false)}
                    className={cn(
                      "group flex items-center px-4 py-4 text-lg font-medium rounded-xl transition-colors",
                      isActive(link.href)
                        ? "bg-blue-100 text-blue-900"
                        : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
                    )}
                  >
                    <span className="ml-4">{link.icon}</span>
                    {link.label}
                  </Link>
                ))}
              </nav>
              <div className="pt-6 border-t border-gray-200 px-4 mb-6">
                <Button
                  onClick={handleLogout}
                  variant="ghost"
                  className="group flex items-center w-full px-4 py-4 text-lg font-medium text-red-600 rounded-xl hover:bg-red-50"
                >
                  <LogOut className="h-6 w-6 ml-4" />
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
