
import { useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { LogOut, Loader2 } from 'lucide-react';

interface LogoutButtonProps {
  isMobile?: boolean;
}

const LogoutButton = ({ isMobile = false }: LogoutButtonProps) => {
  const { signOut, profile } = useAuth();
  const [isLoading, setIsLoading] = useState(false);

  const handleLogout = async () => {
    try {
      setIsLoading(true);
      await signOut(profile?.role);
      toast.success('התנתקת בהצלחה');
    } catch (error) {
      toast.error('שגיאה בהתנתקות');
      setIsLoading(false);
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
      disabled={isLoading}
    >
      {isLoading ? (
        <Loader2 className="h-5 w-5 ml-3 animate-spin" />
      ) : (
        <LogOut className="h-5 w-5 ml-3" />
      )}
      <span className="font-medium">
        {isLoading ? 'מתנתק...' : 'התנתק'}
      </span>
    </Button>
  );
};

export default LogoutButton;
