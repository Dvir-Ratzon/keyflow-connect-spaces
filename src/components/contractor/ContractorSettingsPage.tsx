import { useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { Link } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { Settings, LogOut, Lock, Palette, CreditCard, MessageCircle, Phone } from 'lucide-react';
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

const iconCircle = (Icon: any, color: string) => (
  <span className={`inline-flex items-center justify-center h-12 w-12 rounded-full bg-${color}-50 shadow text-${color}-700 mr-2`}>
    <Icon className="h-6 w-6" />
  </span>
);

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
    <div className="min-h-screen bg-gradient-to-tr from-blue-50 to-white py-12 px-2 md:px-0 flex flex-col items-center" dir="rtl">
      <div className="w-full max-w-2xl space-y-10">
        <div>
          <h1 className="text-4xl font-extrabold text-blue-900 mb-2 text-center">הגדרות</h1>
          <p className="text-gray-500 text-lg text-center">נהל את הפרופיל והעדפות החשבון שלך</p>
        </div>

        {/* Subscription Management */}
        <Card className="shadow-2xl border-0 rounded-2xl bg-white/90 p-0">
          <CardHeader className="pb-0">
            <CardTitle className="flex items-center gap-3 text-2xl font-bold text-blue-800">
              {iconCircle(CreditCard, 'blue')}
              ניהול מנוי
            </CardTitle>
            <CardDescription className="text-base text-gray-500">נהל את המנוי, התשלומים והחיובים שלך</CardDescription>
          </CardHeader>
          <CardContent className="pt-4">
            <div className="flex flex-col md:flex-row items-center justify-between gap-4">
              <div>
                <h4 className="font-semibold text-lg text-gray-800">מנוי ותשלומים</h4>
                <p className="text-sm text-gray-500">צפה בפרטי המנוי, היסטוריית חיובים וסטטיסטיקות שימוש</p>
              </div>
              <Button variant="default" asChild className="bg-blue-600 hover:bg-blue-700 text-white rounded-full px-6 py-2 text-lg shadow">
                <Link to="/contractor/subscription">
                  <CreditCard className="ml-2 h-5 w-5" />
                  נהל מנוי
                </Link>
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Company Branding */}
        <Card className="shadow-2xl border-0 rounded-2xl bg-white/90 p-0">
          <CardHeader className="pb-0">
            <CardTitle className="flex items-center gap-3 text-2xl font-bold text-blue-800">
              {iconCircle(Palette, 'purple')}
              מיתוג החברה
            </CardTitle>
            <CardDescription className="text-base text-gray-500">נהל את המיתוג והמראה של החברה שלך</CardDescription>
          </CardHeader>
          <CardContent className="pt-4">
            <div className="flex flex-col md:flex-row items-center justify-between gap-4">
              <div>
                <h4 className="font-semibold text-lg text-gray-800">לוגו וזהות חזותית</h4>
                <p className="text-sm text-gray-500">נהל את הלוגו, הצבעים והמראה של החברה</p>
              </div>
              <Button variant="default" asChild className="bg-purple-600 hover:bg-purple-700 text-white rounded-full px-6 py-2 text-lg shadow">
                <Link to="/contractor/branding">
                  <Palette className="ml-2 h-5 w-5" />
                  נהל מיתוג
                </Link>
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Contact KeyFlow */}
        <Card className="shadow-2xl border-0 rounded-2xl bg-white/90 p-0">
          <CardHeader className="pb-0">
            <CardTitle className="flex items-center gap-3 text-2xl font-bold text-blue-800">
              {iconCircle(MessageCircle, 'teal')}
              יצירת קשר עם KeyFlow
            </CardTitle>
            <CardDescription className="text-base text-gray-500">צור קשר עם צוות התמיכה שלנו לקבלת עזרה ותמיכה</CardDescription>
          </CardHeader>
          <CardContent className="pt-4">
            <div className="flex flex-col md:flex-row items-center justify-between gap-4">
              <div>
                <h4 className="font-semibold text-lg text-gray-800">תמיכה ויצירת קשר</h4>
                <p className="text-sm text-gray-500">צפה בדרכי יצירת קשר עם צוות KeyFlow לקבלת תמיכה</p>
              </div>
              <Button variant="default" asChild className="bg-teal-600 hover:bg-teal-700 text-white rounded-full px-6 py-2 text-lg shadow">
                <Link to="/contractor/contact">
                  <Phone className="ml-2 h-5 w-5" />
                  פרטי קשר
                </Link>
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Account Actions */}
        <Card className="shadow-2xl border-0 rounded-2xl bg-white/90 p-0">
          <CardHeader className="pb-0">
            <CardTitle className="flex items-center gap-3 text-2xl font-bold text-blue-800">
              {iconCircle(Settings, 'gray')}
              פעולות חשבון
            </CardTitle>
            <CardDescription className="text-base text-gray-500">פעולות ניהול החשבון שלך</CardDescription>
          </CardHeader>
          <CardContent className="pt-4">
            <div className="space-y-6">
              <div className="flex flex-col md:flex-row items-center justify-between gap-4">
                <div>
                  <h4 className="font-semibold text-lg text-gray-800">שינוי סיסמה</h4>
                  <p className="text-sm text-gray-500">עדכן את סיסמת החשבון שלך</p>
                </div>
                <Button variant="default" asChild className="bg-gray-700 hover:bg-gray-900 text-white rounded-full px-6 py-2 text-lg shadow">
                  <Link to="/change-password">
                    <Lock className="ml-2 h-5 w-5" />
                    שנה סיסמה
                  </Link>
                </Button>
              </div>
              <Separator />
              <div className="flex flex-col md:flex-row items-center justify-between gap-4">
                <div>
                  <h4 className="font-semibold text-lg text-red-600">התנתקות</h4>
                  <p className="text-sm text-gray-500">התנתק מהחשבון שלך</p>
                </div>
                <Button variant="destructive" onClick={handleLogout} className="bg-red-600 hover:bg-red-700 text-white rounded-full px-6 py-2 text-lg shadow">
                  <LogOut className="ml-2 h-5 w-5" />
                  התנתק
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default ContractorSettingsPage;
