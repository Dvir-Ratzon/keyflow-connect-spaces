
import { useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { Link } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { Settings, Building2, Bell, LogOut, Lock, Palette, CreditCard, MessageCircle, Phone } from 'lucide-react';
import { toast } from 'sonner';

interface ExtendedProfile {
  id: string;
  email: string;
  full_name: string;
  phone?: string;
  role: 'admin' | 'contractor' | 'tenant';
  company_name?: string;
  company_website?: string;
  company_description?: string;
  company_phone?: string;
  company_address?: string;
  created_at: string;
  updated_at: string;
}

const ContractorSettingsPage = () => {
  const { profile, signOut } = useAuth();
  const extendedProfile = profile as ExtendedProfile;

  const handleLogout = async () => {
    try {
      await signOut();
      toast.success('התנתקת בהצלחה');
    } catch (error) {
      toast.error('שגיאה בהתנתקות');
    }
  };

  return (
    <div className="space-y-6" dir="rtl">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">הגדרות</h1>
        <p className="text-gray-600 mt-2">נהל את הפרופיל והעדפות החשבון שלך</p>
      </div>

      {/* Subscription Management */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CreditCard className="h-5 w-5" />
            ניהול מנוי
          </CardTitle>
          <CardDescription>נהל את המנוי, התשלומים והחיובים שלך</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="font-medium">מנוי ותשלומים</h4>
                <p className="text-sm text-gray-500">צפה בפרטי המנוי, היסטוריית חיובים וסטטיסטיקות שימוש</p>
              </div>
              <Button variant="outline" asChild>
                <Link to="/contractor/subscription">
                  <CreditCard className="ml-2 h-4 w-4" />
                  נהל מנוי
                </Link>
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Company Branding */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Palette className="h-5 w-5" />
            מיתוג החברה
          </CardTitle>
          <CardDescription>נהל את המיתוג והמראה של החברה שלך</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="font-medium">לוגו וזהות חזותית</h4>
                <p className="text-sm text-gray-500">נהל את הלוגו, הצבעים והמראה של החברה</p>
              </div>
              <Button variant="outline" asChild>
                <Link to="/contractor/branding">
                  <Palette className="ml-2 h-4 w-4" />
                  נהל מיתוג
                </Link>
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Contact KeyFlow */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MessageCircle className="h-5 w-5" />
            יצירת קשר עם KeyFlow
          </CardTitle>
          <CardDescription>צור קשר עם צוות התמיכה שלנו לקבלת עזרה ותמיכה</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="font-medium">תמיכה ויצירת קשר</h4>
                <p className="text-sm text-gray-500">צפה בדרכי יצירת קשר עם צוות KeyFlow לקבלת תמיכה</p>
              </div>
              <Button variant="outline" asChild>
                <Link to="/contractor/contact">
                  <Phone className="ml-2 h-4 w-4" />
                  פרטי קשר
                </Link>
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Account Actions */}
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
    </div>
  );
};

export default ContractorSettingsPage;
