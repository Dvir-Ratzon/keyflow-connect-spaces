
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { Building2 } from 'lucide-react';

export const BusinessSettingsSection = () => {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Building2 className="h-5 w-5" />
          הגדרות עסקיות
        </CardTitle>
        <CardDescription>נהל את הגדרות העסק שלך</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h4 className="font-medium">הגדרות חיוב</h4>
              <p className="text-sm text-gray-500">נהל מידע חיוב ותשלומים</p>
            </div>
            <Button variant="outline" disabled>
              בקרוב
            </Button>
          </div>
          <Separator />
          <div className="flex items-center justify-between">
            <div>
              <h4 className="font-medium">ניהול מנויים</h4>
              <p className="text-sm text-gray-500">שדרג או שנה את תוכנית המנוי שלך</p>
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
