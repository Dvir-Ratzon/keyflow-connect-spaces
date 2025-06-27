
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Settings, Bell, Shield, Palette, Globe } from 'lucide-react';

const TenantSettingsPage = () => {
  return (
    <div className="p-8" dir="rtl">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">הגדרות</h1>
        <p className="text-gray-600">נהל את העדפות המערכת שלך</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Notifications Settings */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Bell className="h-5 w-5" />
              התראות
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <Label htmlFor="email-notifications">התראות אימייל</Label>
                <p className="text-sm text-gray-600">קבל התראות על עדכוני פניות</p>
              </div>
              <Switch id="email-notifications" defaultChecked />
            </div>

            <div className="flex items-center justify-between">
              <div>
                <Label htmlFor="push-notifications">התראות דחיפה</Label>
                <p className="text-sm text-gray-600">הודעות מיידיות על הדפדפן</p>
              </div>
              <Switch id="push-notifications" defaultChecked />
            </div>

            <div className="flex items-center justify-between">
              <div>
                <Label htmlFor="announcement-notifications">התראות הודעות</Label>
                <p className="text-sm text-gray-600">הודעות חדשות מהקבלן</p>
              </div>
              <Switch id="announcement-notifications" defaultChecked />
            </div>
          </CardContent>
        </Card>

        {/* Privacy Settings */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Shield className="h-5 w-5" />
              פרטיות ואבטחה
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <Label htmlFor="profile-visibility">נראות פרופיל</Label>
                <p className="text-sm text-gray-600">הצג פרטים לקבלנים</p>
              </div>
              <Switch id="profile-visibility" defaultChecked />
            </div>

            <div className="flex items-center justify-between">
              <div>
                <Label htmlFor="contact-sharing">שיתוף פרטי קשר</Label>
                <p className="text-sm text-gray-600">אפשר לקבלנים ליצור קשר</p>
              </div>
              <Switch id="contact-sharing" defaultChecked />
            </div>

            <Button variant="outline" className="w-full">
              <Shield className="h-4 w-4 ml-2" />
              שנה סיסמה
            </Button>
          </CardContent>
        </Card>

        {/* Appearance Settings */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Palette className="h-5 w-5" />
              מראה
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <Label htmlFor="dark-mode">מצב כהה</Label>
                <p className="text-sm text-gray-600">שנה למצב כהה</p>
              </div>
              <Switch id="dark-mode" />
            </div>

            <div className="flex items-center justify-between">
              <div>
                <Label htmlFor="compact-view">תצוגה דחוסה</Label>
                <p className="text-sm text-gray-600">הצג יותר מידע במסך</p>
              </div>
              <Switch id="compact-view" />
            </div>
          </CardContent>
        </Card>

        {/* Language & Region Settings */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Globe className="h-5 w-5" />
              שפה ואזור
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="language">שפה</Label>
              <p className="text-sm text-gray-600 mb-2">בחר את שפת המערכת</p>
              <select className="w-full p-2 border rounded-lg" defaultValue="he">
                <option value="he">עברית</option>
                <option value="en">English</option>
                <option value="ar">العربية</option>
              </select>
            </div>

            <div>
              <Label htmlFor="timezone">אזור זמן</Label>
              <p className="text-sm text-gray-600 mb-2">בחר את אזור הזמן שלך</p>
              <select className="w-full p-2 border rounded-lg" defaultValue="Asia/Jerusalem">
                <option value="Asia/Jerusalem">ירושלים (GMT+2/+3)</option>
                <option value="Europe/London">לונדון (GMT+0/+1)</option>
                <option value="America/New_York">ניו יורק (GMT-5/-4)</option>
              </select>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Save Button */}
      <div className="mt-8 text-center">
        <Button size="lg">
          <Settings className="h-4 w-4 ml-2" />
          שמור הגדרות
        </Button>
      </div>
    </div>
  );
};

export default TenantSettingsPage;
