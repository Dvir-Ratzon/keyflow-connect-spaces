
import SidebarBrand from './SidebarBrand';
import NavigationMenu from './NavigationMenu';
import LogoutButton from './LogoutButton';

const DesktopSidebar = () => {
  return (
    <div className="hidden lg:flex lg:w-80 lg:flex-col lg:fixed lg:inset-y-0 lg:right-0 lg:bg-white lg:border-l lg:border-gray-100 lg:shadow-sm" dir="rtl">
      <div className="flex flex-col flex-grow pt-6 pb-4 overflow-y-auto">
        {/* Brand */}
        <div className="flex items-center flex-shrink-0 px-6 mb-8">
          <SidebarBrand />
        </div>

        {/* Navigation */}
        <div className="mt-4">
          <NavigationMenu />
        </div>

        {/* Logout */}
        <div className="flex-shrink-0 px-4 mt-4">
          <LogoutButton />
        </div>
      </div>
    </div>
  );
};

export default DesktopSidebar;
