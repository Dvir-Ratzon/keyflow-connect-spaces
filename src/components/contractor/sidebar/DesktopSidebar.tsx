
import SidebarBrand from './SidebarBrand';
import NavigationMenu from './NavigationMenu';
import LogoutButton from './LogoutButton';

const DesktopSidebar = () => {
  return (
    <div className="hidden lg:flex lg:w-80 lg:flex-col lg:fixed lg:inset-y-0 lg:right-0 lg:bg-white lg:border-l lg:border-gray-100 lg:shadow-sm" dir="rtl">
      <div className="flex flex-col h-full pt-6 overflow-y-auto">
        {/* Brand */}
        <div className="flex items-center flex-shrink-0 px-6 mb-8">
          <SidebarBrand />
        </div>

        {/* Navigation - takes up available space */}
        <div className="flex-1 mt-4">
          <NavigationMenu />
        </div>

        {/* Logout - sticky at bottom */}
        <div className="flex-shrink-0 px-4 pb-6 mt-4 border-t border-gray-100 pt-4">
          <LogoutButton />
        </div>
      </div>
    </div>
  );
};

export default DesktopSidebar;
