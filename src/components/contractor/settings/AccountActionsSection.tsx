
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { Settings, Lock, LogOut } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { toast } from 'sonner';

export const AccountActionsSection = () => {
  const { signOut } = useAuth();

  const handleLogout = async () => {
    try {
      await signOut();
      toast.success('התנתקת בהצלחה');
    } catch (error) {
      toast.error('שגיאה בהתנתקות');
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Settings className="h-5 w-5" />
          פעולות חשבון
        </CardTitle>
        <CardDescription>פעולות ניהול החשבון שלך</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h4 className="font-medium">שינוי סיסמה</h4>
              <p className="text-sm text-gray-500">עדכן את סיסמת החשבון שלך</p>
            </div>
            <Button variant="outline" asChild>
              <Link to="/change-password">
                <Lock className="ml-2 h-4 w-4" />
                שנה סיסמה
              </Link>
            </Button>
          </div>
          <Separator />
          <div className="flex items-center justify-between">
            <div>
              <h4 className="font-medium text-red-600">התנתקות</h4>
              <p className="text-sm text-gray-500">התנתק מהחשבון שלך</p>
            </div>
            <Button variant="outline" onClick={handleLogout} className="text-red-600 hover:text-red-700">
              <LogOut className="ml-2 h-4 w-4" />
              התנתק
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
