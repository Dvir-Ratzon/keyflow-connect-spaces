import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import { navigationLinks } from './NavigationLinks';

interface NavigationMenuProps {
  onItemClick?: () => void;
}

const NavigationMenu = ({ onItemClick }: NavigationMenuProps) => {
  const { profile } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const handleNavigation = (href: string) => {
    if (!profile) {
      toast.error('יש להתחבר מחדש');
      navigate('/auth');
      return;
    }
    
    onItemClick?.();
    navigate(href);
  };

  const isActive = (href: string) => {
    if (href === '/contractor') {
      return location.pathname === '/contractor' || location.pathname === '/contractor/';
    }
    return location.pathname.startsWith(href);
  };

  return (
    <nav className="flex-1 px-4 space-y-2">
      {navigationLinks.map((link) => (
        <button
          key={link.href}
          onClick={() => handleNavigation(link.href)}
          className={cn(
            "group flex items-center w-full px-4 py-3 text-sm font-medium rounded-xl transition-all duration-200 text-right",
            isActive(link.href)
              ? "bg-blue-50 text-blue-700 shadow-sm"
              : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
          )}
        >
          <span className={cn(
            "mr-3 ml-0 transition-colors",
            isActive(link.href) ? "text-blue-600" : "text-gray-500 group-hover:text-gray-700"
          )}>
            {link.icon}
          </span>
          <span className="font-medium">{link.label}</span>
        </button>
      ))}
    </nav>
  );
};

export default NavigationMenu;
