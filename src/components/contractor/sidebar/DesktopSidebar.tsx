import SidebarBrand from './SidebarBrand';
import NavigationMenu from './NavigationMenu';
import LogoutButton from './LogoutButton';

const DesktopSidebar = () => {
  return (
    <div className="hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0 lg:right-0 lg:bg-white lg:border-l lg:border-gray-200" dir="rtl">
      <div className="flex flex-col flex-grow pt-5 pb-4 overflow-y-auto">
        {/* Brand */}
        <div className="flex items-center flex-shrink-0 px-4">
          <SidebarBrand />
        </div>
        {/* Navigation */}
        <nav className="mt-8 flex-1 px-2 space-y-1">
          <NavigationMenu />
        </nav>
        {/* Logout */}
        <div className="flex-shrink-0 px-2">
          <LogoutButton />
        </div>
      </div>
    </div>
  );
};

export default DesktopSidebar;
