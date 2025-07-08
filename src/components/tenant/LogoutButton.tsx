
import { useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { LogOut, Loader2 } from 'lucide-react';

interface LogoutButtonProps {
  className?: string;
  variant?: 'default' | 'outline' | 'ghost' | 'destructive' | 'secondary' | 'link';
}

const LogoutButton = ({ className, variant = 'ghost' }: LogoutButtonProps) => {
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

  return (
    <Button
      onClick={handleLogout}
      variant={variant}
      className={className}
      disabled={isLoading}
    >
      {isLoading ? (
        <Loader2 className="h-4 w-4 ml-2 animate-spin" />
      ) : (
        <LogOut className="h-4 w-4 ml-2" />
      )}
      <span>
        {isLoading ? 'מתנתק...' : 'התנתק'}
      </span>
    </Button>
  );
};

export default LogoutButton;
