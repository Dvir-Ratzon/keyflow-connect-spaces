
import { useAuth } from '@/hooks/useAuth';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { LogOut } from 'lucide-react';

interface LogoutButtonProps {
  isMobile?: boolean;
}

const LogoutButton = ({ isMobile = false }: LogoutButtonProps) => {
  const { signOut } = useAuth();

  const handleLogout = async () => {
    try {
      await signOut();
      toast.success('התנתקת בהצלחה');
    } catch (error) {
      toast.error('שגיאה בהתנתקות');
    }
  };

  const buttonClass = isMobile 
    ? "group flex items-center w-full px-3 py-3 text-sm font-medium text-red-600 rounded-lg hover:bg-red-50 hover:text-red-700 transition-all duration-200"
    : "group flex items-center w-full px-4 py-3 text-sm font-medium text-red-600 rounded-xl hover:bg-red-50 hover:text-red-700 transition-all duration-200";

  return (
    <Button
      onClick={handleLogout}
      variant="ghost"
      className={buttonClass}
    >
      <LogOut className="h-5 w-5 ml-3" />
      <span className="font-medium">התנתק</span>
    </Button>
  );
};

export default LogoutButton;
