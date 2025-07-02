import { useState, useEffect } from 'react';
import { useLocation, Link } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { useContractorBranding } from '@/hooks/useContractorBranding';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import {
  Home,
  Building2,
  Users,
  MessageSquare,
  Settings,
  Megaphone,
  LogOut,
  Menu,
  Palette,
  X
} from 'lucide-react';

const ContractorSidebarNew = () => {
  const location = useLocation();
  const { profile, signOut } = useAuth();
  const { branding } = useContractorBranding();
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  const navigation = [
    { name: 'דף הבית', href: '/contractor', icon: Home },
    { name: 'בקשות שירות', href: '/contractor/service-requests', icon: MessageSquare },
    { name: 'הודעות', href: '/contractor/announcements', icon: Megaphone },
    { name: 'פרויקטים', href: '/contractor/projects', icon: Building2 },
    { name: 'דיירים', href: '/contractor/tenants', icon: Users },
    { name: 'מיתוג החברה', href: '/contractor/branding', icon: Palette },
    { name: 'הגדרות', href: '/contractor/settings', icon: Settings },
  ];

  const handleLogout = async () => {
    await signOut();
  };

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map(n => n[0])
      .join('')
      .toUpperCase();
  };

  // Get display name - prefer company name over full name
  const getDisplayName = () => {
    if (branding?.company_name) {
      return branding.company_name;
    }
    return profile?.full_name || 'קבלן';
  };

  const SidebarContent = () => (
    <div className="flex h-full flex-col" dir="rtl">
      {/* Navigation */}
      <ScrollArea className="flex-1 px-2 py-1">
        <nav className="space-y-1">
          {navigation.map((item) => {
            const isActive = location.pathname === item.href;
            return (
              <Link
                key={item.name}
                to={item.href}
                onClick={() => setIsMobileOpen(false)}
                className={cn(
                  'flex flex-row-reverse items-center rounded-md px-0 py-2 text-sm font-medium transition-colors text-right',
                  isActive
                    ? 'bg-blue-50 text-blue-700'
                    : 'text-gray-700 hover:bg-gray-50 hover:text-gray-900'
                )}
              >
                <item.icon className="h-4 w-4 flex-shrink-0 ml-3" />
                <span className="text-right truncate">{item.name}</span>
              </Link>
            );
          })}
        </nav>
      </ScrollArea>
    </div>
  );

  // User Profile section for both desktop and mobile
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
              {branding?.company_name ? 'חברה' : 'קבלן'}
            </span>
          </div>
          <div className="h-9 w-9 rounded-xl bg-white border shadow flex items-center justify-center overflow-hidden flex-shrink-0">
            {branding?.company_logo_url ? (
              <img
                src={branding.company_logo_url}
                alt={`לוגו ${getDisplayName()}`}
                className="object-contain h-7 w-7"
              />
            ) : (
              <div className="bg-blue-600 text-white text-xs h-full w-full flex items-center justify-center rounded-xl">
                {getInitials(getDisplayName())}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );

  const BrandedHeader = () => (
    <div className="flex flex-row-reverse items-center gap-2 min-w-0">
      <div className="flex flex-col text-right min-w-0">
        <span className="font-bold text-gray-900 truncate text-base lg:text-lg">
          {branding?.company_name || 'קבלן'}
        </span>
        <span className="text-xs lg:text-sm text-gray-500">
          {branding?.company_name ? 'חברה' : 'קבלן'}
        </span>
      </div>
      <div className="rounded-xl bg-white border shadow flex items-center justify-center overflow-hidden flex-shrink-0 h-9 w-9 lg:h-12 lg:w-12">
        {branding?.company_logo_url ? (
          <img
            src={branding.company_logo_url}
            alt={`לוגו ${branding?.company_name || 'קבלן'}`}
            className="object-contain h-7 w-7 lg:h-10 lg:w-10"
          />
        ) : (
          <div className="bg-blue-600 text-white text-xs lg:text-base h-full w-full flex items-center justify-center rounded-xl">
            {getInitials(branding?.company_name || 'קבלן')}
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

      {/* Mobile Sidebar */}
      <Sheet open={isMobileOpen} onOpenChange={setIsMobileOpen}>
        <SheetTrigger asChild>
          <Button
            variant="ghost"
            size="sm"
            className="lg:hidden fixed top-4 right-4 z-40 bg-white shadow-md"
          >
            <Menu className="h-5 w-5" />
          </Button>
        </SheetTrigger>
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

export default ContractorSidebarNew;
