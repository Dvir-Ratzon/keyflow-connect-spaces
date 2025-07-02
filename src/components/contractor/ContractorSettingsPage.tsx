import { useAuth } from '@/hooks/useAuth';
import { Link } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { Settings, CreditCard, Palette, MessageCircle, Phone, LogOut, Lock } from 'lucide-react';
import { toast } from 'sonner';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { useContractorBranding } from '@/hooks/useContractorBranding';

const ContractorSettingsPage = () => {
  const { profile, signOut } = useAuth();
  const { branding } = useContractorBranding();

  const handleLogout = async () => {
    try {
      await signOut();
      toast.success('התנתקת בהצלחה');
    } catch (error) {
      toast.error('שגיאה בהתנתקות');
    }
  };

  // Profile info
  const fullName = profile?.full_name || '';
  const email = profile?.email || '';
  const role = profile?.role || '';
  const companyName = branding?.company_name || profile?.company_name || '';
  const companyLogo = branding?.company_logo_url || profile?.company_logo_url || '';

  return (
    <div className="max-w-4xl mx-auto py-10 px-4 space-y-10" dir="rtl">
      {/* Header */}
      <Card className="bg-gradient-to-tr from-blue-50 to-white rounded-2xl shadow-lg border-0 p-0">
        <div className="flex flex-col md:flex-row items-center gap-8 p-8">
          {/* Logo */}
          <div className="flex flex-col items-center min-w-[140px]">
            <div className="h-32 w-32 rounded-xl bg-white border shadow flex items-center justify-center overflow-hidden">
              {companyLogo ? (
                <img src={companyLogo} alt={companyName} className="object-contain h-28 w-28 p-2" />
              ) : (
                <div className="bg-blue-600 text-white text-3xl h-full w-full flex items-center justify-center rounded-xl">
                  {companyName ? companyName.charAt(0) : '?'}
                </div>
              )}
            </div>
            <span className="text-lg font-bold text-gray-900 mt-3 text-center w-full">{companyName}</span>
          </div>
          {/* Company name and badge */}
          <div className="flex-1 flex flex-col items-center md:items-end gap-2">
            <div className="flex items-center gap-3 justify-center md:justify-end w-full">
              <span className="text-3xl font-extrabold text-gray-900 leading-tight text-center">{companyName}</span>
              {role && (
                <Badge variant="secondary" className="text-base px-4 py-1">{role === 'contractor' ? 'קבלן' : role}</Badge>
              )}
            </div>
          </div>
        </div>
      </Card>

      {/* Settings Sections */}
      <div className="space-y-10">
        {/* Account Management Section */}
        <div>
          <h2 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
            <Settings className="h-6 w-6 text-blue-700" /> ניהול חשבון
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Change Password */}
            <Card className="hover:shadow-xl transition-shadow border-blue-100">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-blue-700">
                  <Lock className="h-5 w-5" /> שינוי סיסמה
                </CardTitle>
                <CardDescription>עדכן את סיסמת החשבון שלך</CardDescription>
              </CardHeader>
              <CardContent>
                <Button variant="default" asChild className="bg-blue-600 hover:bg-blue-700 text-white w-full">
                  <Link to="/change-password">
                    שנה סיסמה
                  </Link>
                </Button>
              </CardContent>
            </Card>
            {/* Logout */}
            <Card className="hover:shadow-xl transition-shadow border-blue-100">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-red-700">
                  <LogOut className="h-5 w-5" /> התנתקות
                </CardTitle>
                <CardDescription>התנתק מהחשבון שלך</CardDescription>
              </CardHeader>
              <CardContent>
                <Button variant="destructive" onClick={handleLogout} className="bg-red-600 hover:bg-red-700 text-white w-full">
                  התנתק
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>

        <Separator />

        {/* Company & Support Section */}
        <div>
          <h2 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
            <Palette className="h-6 w-6 text-blue-700" /> חברה ותמיכה
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Subscription Management */}
            <Card className="hover:shadow-xl transition-shadow border-blue-100">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-blue-700">
                  <CreditCard className="h-5 w-5" /> ניהול מנוי
                </CardTitle>
                <CardDescription>נהל את המנוי, התשלומים והחיובים שלך</CardDescription>
              </CardHeader>
              <CardContent>
                <Button variant="default" asChild className="bg-blue-600 hover:bg-blue-700 text-white w-full">
                  <Link to="/contractor/subscription">
                    נהל מנוי
                  </Link>
                </Button>
              </CardContent>
            </Card>
            {/* Company Branding */}
            <Card className="hover:shadow-xl transition-shadow border-blue-100">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-blue-700">
                  <Palette className="h-5 w-5" /> מיתוג החברה
                </CardTitle>
                <CardDescription>נהל את המיתוג והמראה של החברה שלך</CardDescription>
              </CardHeader>
              <CardContent>
                <Button variant="default" asChild className="bg-blue-600 hover:bg-blue-700 text-white w-full">
                  <Link to="/contractor/branding">
                    נהל מיתוג
                  </Link>
                </Button>
              </CardContent>
            </Card>
            {/* Contact KeyFlow */}
            <Card className="hover:shadow-xl transition-shadow border-blue-100">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-blue-700">
                  <MessageCircle className="h-5 w-5" /> יצירת קשר עם KeyFlow
                </CardTitle>
                <CardDescription>צור קשר עם צוות התמיכה שלנו לקבלת עזרה ותמיכה</CardDescription>
              </CardHeader>
              <CardContent>
                <Button variant="default" asChild className="bg-blue-600 hover:bg-blue-700 text-white w-full">
                  <Link to="/contractor/contact">
                    פרטי קשר
                  </Link>
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ContractorSettingsPage;
