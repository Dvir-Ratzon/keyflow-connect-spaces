import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Settings, Bell, Shield, Palette, Globe, Save, Moon, Sun, Languages, Clock, User, Lock } from 'lucide-react';
import { toast } from 'sonner';

const TenantSettingsPage = () => {
  const [settings, setSettings] = useState({
    emailNotifications: true,
    pushNotifications: true,
    announcementNotifications: true,
    profileVisibility: true,
    contactSharing: true,
    darkMode: false,
    compactView: false,
    language: 'he',
    timezone: 'Asia/Jerusalem'
  });

  const [isSaving, setIsSaving] = useState(false);

  const handleSettingChange = (key: string, value: boolean | string) => {
    setSettings(prev => ({ ...prev, [key]: value }));
  };

  const handleSaveSettings = async () => {
    setIsSaving(true);
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000));
    setIsSaving(false);
    toast.success('ההגדרות נשמרו בהצלחה');
  };

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6" dir="rtl">
      {/* Header */}
      <div className="bg-gradient-to-l from-indigo-50 to-purple-50 rounded-xl p-6 border border-indigo-100">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2 flex items-center gap-3">
              <Settings className="h-8 w-8 text-indigo-600" />
              הגדרות מערכת
            </h1>
            <p className="text-gray-600">נהל את העדפות המערכת שלך</p>
          </div>
          
          <Button 
            onClick={handleSaveSettings}
            disabled={isSaving}
            className="bg-indigo-600 hover:bg-indigo-700 text-white shadow-md hover:shadow-lg transition-all duration-200"
          >
            <Save className="h-4 w-4 ml-2" />
            {isSaving ? 'שומר...' : 'שמור הגדרות'}
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Notifications Settings */}
        <Card className="bg-white shadow-sm border border-gray-100">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Bell className="h-5 w-5 text-blue-600" />
              התראות
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex items-center justify-between p-4 bg-blue-50 rounded-lg">
              <div>
                <Label htmlFor="email-notifications" className="text-sm font-medium text-gray-700">התראות אימייל</Label>
                <p className="text-sm text-gray-600">קבל התראות על עדכוני פניות</p>
              </div>
              <Switch 
                id="email-notifications" 
                checked={settings.emailNotifications}
                onCheckedChange={(checked) => handleSettingChange('emailNotifications', checked)}
              />
            </div>

            <div className="flex items-center justify-between p-4 bg-blue-50 rounded-lg">
              <div>
                <Label htmlFor="push-notifications" className="text-sm font-medium text-gray-700">התראות דחיפה</Label>
                <p className="text-sm text-gray-600">הודעות מיידיות על הדפדפן</p>
              </div>
              <Switch 
                id="push-notifications" 
                checked={settings.pushNotifications}
                onCheckedChange={(checked) => handleSettingChange('pushNotifications', checked)}
              />
            </div>

            <div className="flex items-center justify-between p-4 bg-blue-50 rounded-lg">
              <div>
                <Label htmlFor="announcement-notifications" className="text-sm font-medium text-gray-700">התראות הודעות</Label>
                <p className="text-sm text-gray-600">הודעות חדשות מהקבלן</p>
              </div>
              <Switch 
                id="announcement-notifications" 
                checked={settings.announcementNotifications}
                onCheckedChange={(checked) => handleSettingChange('announcementNotifications', checked)}
              />
            </div>
          </CardContent>
        </Card>

        {/* Privacy Settings */}
        <Card className="bg-white shadow-sm border border-gray-100">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Shield className="h-5 w-5 text-green-600" />
              פרטיות ואבטחה
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex items-center justify-between p-4 bg-green-50 rounded-lg">
              <div>
                <Label htmlFor="profile-visibility" className="text-sm font-medium text-gray-700">נראות פרופיל</Label>
                <p className="text-sm text-gray-600">הצג פרטים לקבלנים</p>
              </div>
              <Switch 
                id="profile-visibility" 
                checked={settings.profileVisibility}
                onCheckedChange={(checked) => handleSettingChange('profileVisibility', checked)}
              />
            </div>

            <div className="flex items-center justify-between p-4 bg-green-50 rounded-lg">
              <div>
                <Label htmlFor="contact-sharing" className="text-sm font-medium text-gray-700">שיתוף פרטי קשר</Label>
                <p className="text-sm text-gray-600">אפשר לקבלנים ליצור קשר</p>
              </div>
              <Switch 
                id="contact-sharing" 
                checked={settings.contactSharing}
                onCheckedChange={(checked) => handleSettingChange('contactSharing', checked)}
              />
            </div>

            <Button variant="outline" className="w-full border-green-200 text-green-700 hover:bg-green-50">
              <Lock className="h-4 w-4 ml-2" />
              שנה סיסמה
            </Button>
          </CardContent>
        </Card>

        {/* Appearance Settings */}
        <Card className="bg-white shadow-sm border border-gray-100">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Palette className="h-5 w-5 text-purple-600" />
              מראה
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex items-center justify-between p-4 bg-purple-50 rounded-lg">
              <div className="flex items-center gap-3">
                {settings.darkMode ? (
                  <Moon className="h-5 w-5 text-purple-600" />
                ) : (
                  <Sun className="h-5 w-5 text-purple-600" />
                )}
                <div>
                  <Label htmlFor="dark-mode" className="text-sm font-medium text-gray-700">מצב כהה</Label>
                  <p className="text-sm text-gray-600">שנה למצב כהה</p>
                </div>
              </div>
              <Switch 
                id="dark-mode" 
                checked={settings.darkMode}
                onCheckedChange={(checked) => handleSettingChange('darkMode', checked)}
              />
            </div>

            <div className="flex items-center justify-between p-4 bg-purple-50 rounded-lg">
              <div>
                <Label htmlFor="compact-view" className="text-sm font-medium text-gray-700">תצוגה דחוסה</Label>
                <p className="text-sm text-gray-600">הצג יותר מידע במסך</p>
              </div>
              <Switch 
                id="compact-view" 
                checked={settings.compactView}
                onCheckedChange={(checked) => handleSettingChange('compactView', checked)}
              />
            </div>
          </CardContent>
        </Card>

        {/* Language & Region Settings */}
        <Card className="bg-white shadow-sm border border-gray-100">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Globe className="h-5 w-5 text-orange-600" />
              שפה ואזור
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="language" className="text-sm font-medium text-gray-700 flex items-center gap-2">
                <Languages className="h-4 w-4" />
                שפה
              </Label>
              <p className="text-sm text-gray-600">בחר את שפת המערכת</p>
              <Select value={settings.language} onValueChange={(value) => handleSettingChange('language', value)}>
                <SelectTrigger className="bg-orange-50 border-orange-200">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="he">עברית</SelectItem>
                  <SelectItem value="en">English</SelectItem>
                  <SelectItem value="ar">العربية</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="timezone" className="text-sm font-medium text-gray-700 flex items-center gap-2">
                <Clock className="h-4 w-4" />
                אזור זמן
              </Label>
              <p className="text-sm text-gray-600">בחר את אזור הזמן שלך</p>
              <Select value={settings.timezone} onValueChange={(value) => handleSettingChange('timezone', value)}>
                <SelectTrigger className="bg-orange-50 border-orange-200">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Asia/Jerusalem">ירושלים (GMT+2/+3)</SelectItem>
                  <SelectItem value="Europe/London">לונדון (GMT+0/+1)</SelectItem>
                  <SelectItem value="America/New_York">ניו יורק (GMT-5/-4)</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Account Actions */}
      <Card className="bg-white shadow-sm border border-gray-100">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <User className="h-5 w-5 text-red-600" />
            פעולות חשבון
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Button variant="outline" className="border-red-200 text-red-700 hover:bg-red-50">
              <Lock className="h-4 w-4 ml-2" />
              שנה סיסמה
            </Button>
            <Button variant="outline" className="border-orange-200 text-orange-700 hover:bg-orange-50">
              <User className="h-4 w-4 ml-2" />
              מחק חשבון
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default TenantSettingsPage;
