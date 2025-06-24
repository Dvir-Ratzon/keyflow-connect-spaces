
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { Bell } from 'lucide-react';

export const NotificationSettingsSection = () => {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Bell className="h-5 w-5" />
          הגדרות התראות
        </CardTitle>
        <CardDescription>בחר איך תרצה לקבל התראות</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h4 className="font-medium">התראות אימייל</h4>
              <p className="text-sm text-gray-500">קבל התראות בדוא"ל על פעילות חשובה</p>
            </div>
            <Button variant="outline" disabled>
              בקרוב
            </Button>
          </div>
          <Separator />
          <div className="flex items-center justify-between">
            <div>
              <h4 className="font-medium">התראות פוש</h4>
              <p className="text-sm text-gray-500">קבל התראות בזמן אמת בדפדפן</p>
            </div>
            <Button variant="outline" disabled>
              בקרוב
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
