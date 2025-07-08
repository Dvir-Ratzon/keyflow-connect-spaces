
import { useAuth } from '@/hooks/useAuth';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Building2, Users, Settings, LogOut, Menu } from 'lucide-react';
import { useState } from 'react';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import TenantSidebar from '@/components/ui/TenantSidebar';
import ContractorSidebarNew from '@/components/ui/ContractorSidebarNew';
import { NotificationBell } from '@/components/notifications/NotificationBell';

interface LayoutProps {
  children: React.ReactNode;
  title: string;
}

const Layout = ({ children, title }: LayoutProps) => {
  const { profile, signOut } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map(n => n[0])
      .join('')
      .toUpperCase();
  };

  const getRoleDisplayName = (role: string) => {
    switch (role) {
      case 'admin': return 'מנהל';
      case 'contractor': return 'קבלן';
      case 'tenant': return 'דייר';
      default: return role;
    }
  };

  const getRoleIcon = (role: string) => {
    switch (role) {
      case 'contractor': return <Building2 className="h-4 w-4" />;
      case 'tenant': return <Users className="h-4 w-4" />;
      default: return <Settings className="h-4 w-4" />;
    }
  };

  const handleSignOut = async () => {
    await signOut(profile?.role);
  };

  // Show appropriate sidebar based on role
  const showSidebar = profile?.role === 'contractor' || profile?.role === 'tenant';

  // Set background based on role
  const getBackgroundClass = () => {
    if (profile?.role === 'contractor') {
      return 'min-h-screen bg-gradient-to-tr from-blue-50 to-white';
    }
    return 'min-h-screen bg-transparent';
  };

  return (
    <div className={getBackgroundClass()} dir="rtl">
      {/* Render appropriate sidebar based on role */}
      {profile?.role === 'tenant' && <TenantSidebar />}
      {profile?.role === 'contractor' && <ContractorSidebarNew />}

      {/* Main content area with proper margin when sidebar is visible */}
      <div className={showSidebar ? "md:mr-64" : ""}>
        {/* Header */}
        <header className="bg-white border-b border-gray-200 px-4 py-3 sticky top-0 z-10">
          <div className="flex flex-row-reverse items-center justify-between">
            <div className="flex flex-row-reverse items-center gap-4">
              {!showSidebar && (
                <Sheet open={sidebarOpen} onOpenChange={setSidebarOpen}>
                  <SheetTrigger asChild>
                    <Button variant="ghost" size="sm" className="md:hidden">
                      <Menu className="h-5 w-5" />
                    </Button>
                  </SheetTrigger>
                  <SheetContent side="right" className="w-80" dir="rtl">
                    <div className="py-4">
                      <h2 className="text-lg font-semibold mb-4 text-right">תפריט</h2>
                      {/* Mobile menu content can be added here */}
                    </div>
                  </SheetContent>
                </Sheet>
              )}
              <h1 className="text-xl font-semibold text-gray-900 text-right">{title}</h1>
            </div>

            <div className="flex flex-row-reverse items-center gap-4">
              {/* Notification Bell - prominently displayed */}
              <NotificationBell />
              
              <div className="text-right">
                <p className="text-sm font-medium text-gray-900 text-right">{profile?.full_name}</p>
                <div className="flex flex-row-reverse items-center gap-1 text-xs text-gray-500">
                  {profile?.role && getRoleIcon(profile.role)}
                  <span className="text-right">{profile?.role && getRoleDisplayName(profile.role)}</span>
                </div>
              </div>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="relative h-8 w-8 rounded-full">
                    <Avatar className="h-8 w-8">
                      <AvatarFallback className="bg-blue-600 text-white text-xs">
                        {profile?.full_name ? getInitials(profile.full_name) : 'U'}
                      </AvatarFallback>
                    </Avatar>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent className="w-56 bg-white" align="end">
                  <DropdownMenuItem onClick={handleSignOut} className="text-right">
                    <LogOut className="ml-2 h-4 w-4" />
                    <span className="text-right">התנתק</span>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="container mx-auto px-4 py-6 max-w-full">
          {children}
        </main>
      </div>
    </div>
  );
};

export default Layout;
