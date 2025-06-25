
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { Menu } from 'lucide-react';
import SidebarBrand from './SidebarBrand';
import NavigationMenu from './NavigationMenu';
import LogoutButton from './LogoutButton';

const MobileSidebar = () => {
  const [open, setOpen] = useState(false);

  const handleItemClick = () => {
    setOpen(false);
  };

  return (
    <div className="lg:hidden">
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
              <SidebarBrand isMobile />
            </div>

            {/* Mobile Navigation - takes up available space */}
            <div className="flex-1 py-4 overflow-y-auto">
              <NavigationMenu onItemClick={handleItemClick} />
            </div>

            {/* Mobile Logout - sticky at bottom */}
            <div className="flex-shrink-0 p-4 border-t border-gray-200">
              <LogoutButton isMobile />
            </div>
          </div>
        </SheetContent>
      </Sheet>
    </div>
  );
};

export default MobileSidebar;
