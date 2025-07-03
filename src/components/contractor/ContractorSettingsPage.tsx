import { useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { Link } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { Settings, LogOut, Lock, Palette, CreditCard, MessageCircle, Phone, ChevronLeft } from 'lucide-react';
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
    <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-6" dir="rtl">
      {/* Header */}
      <div className="bg-gradient-to-l from-blue-50 to-indigo-50 rounded-xl p-6 border border-blue-100">
        <div className="flex items-center gap-3 mb-3">
          <div className="bg-blue-600 p-3 rounded-xl">
            <Settings className="h-8 w-8 text-white" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">הגדרות</h1>
            <p className="text-gray-600 mt-1">נהל את הפרופיל והעדפות החשבון שלך</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Subscription Management */}
        <Card className="h-fit">
          <CardHeader>
            <CardTitle className="flex items-center gap-3 text-xl">
              <div className="bg-blue-100 p-2 rounded-lg">
                <CreditCard className="h-5 w-5 text-blue-600" />
              </div>
              ניהול מנוי
            </CardTitle>
            <CardDescription>
              נהל את המנוי, התשלומים והחיובים שלך
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="bg-blue-700 rounded-lg p-4 border border-blue-700">
              <h4 className="font-semibold text-white mb-2">מנוי ותשלומים</h4>
              <p className="text-sm text-white mb-4">
                צפה בפרטי המנוי, היסטוריית חיובים וסטטיסטיקות שימוש
              </p>
              <Button asChild variant="ghost" className="w-full text-white bg-blue-800 hover:bg-blue-900 border-none">
                <Link to="/contractor/subscription" className="no-underline">
                  <CreditCard className="ml-2 h-4 w-4" />
                  נהל מנוי
                </Link>
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Contact KeyFlow */}
        <Card className="h-fit">
          <CardHeader>
            <CardTitle className="flex items-center gap-3 text-xl">
              <div className="bg-teal-100 p-2 rounded-lg">
                <MessageCircle className="h-5 w-5 text-teal-600" />
              </div>
              יצירת קשר עם KeyFlow
            </CardTitle>
            <CardDescription>
              צור קשר עם צוות התמיכה שלנו לקבלת עזרה ותמיכה
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="bg-gray-50 rounded-lg p-4 border">
              <h4 className="font-semibold text-teal-900 mb-2">תמיכה ויצירת קשר</h4>
              <p className="text-sm text-teal-700 mb-4">
                צפה בדרכי יצירת קשר עם צוות KeyFlow לקבלת תמיכה
              </p>
              <Button asChild className="w-full bg-teal-600 hover:bg-teal-700">
                <Link to="/contractor/contact">
                  <Phone className="ml-2 h-4 w-4" />
                  פרטי קשר
                </Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Account Actions */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-3 text-xl">
            <div className="bg-gray-100 p-2 rounded-lg">
              <Settings className="h-5 w-5 text-gray-600" />
            </div>
            פעולות חשבון
          </CardTitle>
          <CardDescription>
            פעולות ניהול החשבון שלך
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-gray-50 rounded-lg p-4 border">
              <div className="flex items-center gap-3 mb-3">
                <div className="bg-gray-200 p-2 rounded-lg">
                  <Lock className="h-4 w-4 text-gray-600" />
                </div>
                <div>
                  <h4 className="font-semibold text-gray-900">שינוי סיסמה</h4>
                  <p className="text-sm text-gray-600">עדכן את סיסמת החשבון שלך</p>
                </div>
              </div>
              <Button variant="outline" asChild className="w-full">
                <Link to="/change-password">
                  <Lock className="ml-2 h-4 w-4" />
                  שנה סיסמה
                </Link>
              </Button>
            </div>

            <div className="bg-gray-50 rounded-lg p-4 border">
              <div className="flex items-center gap-3 mb-3">
                <div className="bg-red-200 p-2 rounded-lg">
                  <LogOut className="h-4 w-4 text-red-600" />
                </div>
                <div>
                  <h4 className="font-semibold text-red-900">התנתקות</h4>
                  <p className="text-sm text-red-700">התנתק מהחשבון שלך</p>
                </div>
              </div>
              <Button 
                variant="destructive" 
                onClick={handleLogout} 
                className="w-full bg-red-600 hover:bg-red-700"
              >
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
