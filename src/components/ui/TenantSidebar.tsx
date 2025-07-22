
import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { ScrollArea } from '@/components/ui/scroll-area';
import { LogOut, Menu, Home, Wrench, MessageSquare, Settings, User, FileText, ArrowRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

interface TenantSidebarProps {
  showBackButton?: boolean;
  onBackClick?: () => void;
}

const TenantSidebar = ({ showBackButton = false, onBackClick }: TenantSidebarProps) => {
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const { signOut, profile } = useAuth();
  const location = useLocation();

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
      label: "המסמכים שלי",
      href: "/tenant/documents",
      icon: <FileText className="h-5 w-5" />,
    },
    {
      label: "הגדרות פרופיל",
      href: "/tenant/settings",
      icon: <Settings className="h-5 w-5" />,
    },
  ];

  const isActive = (href: string) => location.pathname === href;

  const getInitials = (name: string) => {
    if (!name) return 'ד';
    return name.split(' ').map(n => n[0]).join('').toUpperCase();
  };

  const getDisplayName = () => {
    return profile?.full_name || 'דייר';
  };

  // שליפת פרטי הקבלן של הדייר (הפרויקט הראשון)
  const { data: contractorBranding } = useQuery({
    queryKey: ['tenant-contractor-branding', profile?.id],
    queryFn: async () => {
      if (!profile?.id) return null;
      const { data, error } = await supabase
        .from('project_tenants')
        .select(`
          project:project_id (
            id,
            contractor:contractor_id (
              company_name,
              company_logo_url
            )
          )
        `)
        .eq('tenant_id', profile.id)
        .limit(1)
        .single();
      if (error) return null;
      return data?.project?.contractor || null;
    },
    enabled: !!profile?.id,
  });

  // Sidebar content (links)
  const SidebarContent = () => (
    <ScrollArea className="flex-1 px-2 py-1">
      <nav className="space-y-1">
        {links.map((link) => (
          <Link
            key={link.href}
            to={link.href}
            onClick={() => setIsMobileOpen(false)}
            className={cn(
              'flex flex-row-reverse items-center rounded-md px-0 py-2 text-sm font-medium transition-colors text-right',
              isActive(link.href)
                ? 'bg-blue-50 text-blue-700'
                : 'text-gray-700 hover:bg-gray-50 hover:text-gray-900'
            )}
          >
            <span className="ml-3">{link.icon}</span>
            <span className="text-right truncate">{link.label}</span>
          </Link>
        ))}
      </nav>
    </ScrollArea>
  );

  // User Profile section
  const SidebarProfile = () => (
    <div className="border-t border-gray-200 p-3">
      <div className="flex flex-row-reverse items-center justify-between">
        <Button
          variant="ghost"
          size="sm"
          onClick={handleLogout}
          className="h-7 w-7 p-0 text-gray-500 hover:text-red-600"
        >
          <LogOut className="h-3.5 w-3.5" />
        </Button>
        <div className="flex flex-row-reverse items-center gap-2 min-w-0">
          <div className="flex flex-col text-right min-w-0">
            <span className="text-sm font-medium text-gray-900 truncate">
              {getDisplayName()}
            </span>
            <span className="text-xs text-gray-500">
              {'דייר'}
            </span>
          </div>
          <div className="h-9 w-9 rounded-xl bg-white border shadow flex items-center justify-center overflow-hidden flex-shrink-0">
            <div className="bg-blue-600 text-white text-xs h-full w-full flex items-center justify-center rounded-xl">
              {getInitials(getDisplayName())}
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  // Branded header (מותאם לקבלן, ללא תיאור נוסף)
  const BrandedHeader = () => (
    <div className="flex flex-row-reverse items-center gap-2 min-w-0">
      <div className="flex flex-col text-right min-w-0">
        <span className="font-bold text-gray-900 truncate text-base lg:text-lg">
          {contractorBranding?.company_name || getDisplayName()}
        </span>
      </div>
      <div className="rounded-xl bg-white border shadow flex items-center justify-center overflow-hidden flex-shrink-0 h-9 w-9 lg:h-12 lg:w-12">
        {contractorBranding?.company_logo_url ? (
          <img
            src={contractorBranding.company_logo_url + '?v=' + Date.now()}
            alt={contractorBranding.company_name || 'לוגו חברה'}
            className="object-contain h-7 w-7 lg:h-10 lg:w-10"
          />
        ) : (
          <div className="bg-blue-600 text-white text-xs lg:text-base h-full w-full flex items-center justify-center rounded-xl">
            {getInitials(getDisplayName())}
          </div>
        )}
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <div className="hidden lg:fixed lg:inset-y-0 lg:z-50 lg:flex lg:w-64 lg:flex-col" dir="rtl">
        <div className="flex grow flex-col gap-y-5 overflow-y-auto border-l border-gray-200 bg-gray-50 px-0">
          <div className="flex items-center h-20 border-b border-gray-200 px-4 pt-4">
            <BrandedHeader />
          </div>
          <div className="flex-1 flex flex-col">
            <SidebarContent />
            <SidebarProfile />
          </div>
        </div>
      </div>

      {/* Mobile Back Button (separate from sidebar trigger) */}
      {showBackButton && (
        <Button
          onClick={onBackClick}
          variant="ghost"
          size="sm"
          className="lg:hidden fixed top-4 right-4 z-40 bg-gray-700 hover:bg-gray-800 text-white shadow-md h-10 w-10 rounded-full p-0"
        >
          <ArrowRight className="h-5 w-5" />
        </Button>
      )}

      {/* Mobile Sidebar */}
      <Sheet open={isMobileOpen} onOpenChange={setIsMobileOpen}>
        {/* Mobile Menu Button (only show when not showing back button) */}
        {!showBackButton && (
          <SheetTrigger asChild>
            <Button
              variant="ghost"
              size="sm"
              className="lg:hidden fixed top-4 right-4 z-40 bg-white shadow-md"
            >
              <Menu className="h-5 w-5" />
            </Button>
          </SheetTrigger>
        )}
        
        <SheetContent side="right" className="w-64 p-0 flex flex-col h-full" dir="rtl" hideDefaultCloseButton={true}>
          <div className="flex items-center justify-between h-14 border-b border-gray-200 px-4">
            <BrandedHeader />
            <button
              onClick={() => setIsMobileOpen(false)}
              className="p-0"
              aria-label="סגור סרגל צד"
            >
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-6 w-6 text-gray-600">
                <rect x="4" y="4" width="16" height="16" rx="2" />
                <line x1="9" y1="4" x2="9" y2="20" />
              </svg>
            </button>
          </div>
          <div className="flex-1 flex flex-col">
            <SidebarContent />
            <SidebarProfile />
          </div>
        </SheetContent>
      </Sheet>
    </>
  );
};

export default TenantSidebar;
