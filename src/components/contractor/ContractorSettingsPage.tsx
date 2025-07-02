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
    <div className="space-y-8 max-w-3xl mx-auto px-2 md:px-0" dir="rtl">
      {/* Profile/Company Header */}
      <Card className="p-0 bg-gradient-to-tr from-blue-50 to-white border-0 shadow-lg">
        <div className="flex flex-col md:flex-row items-center gap-6 p-8">
          {/* Logo and company name */}
          <div className="flex flex-col items-center gap-2 md:items-center min-w-[140px]">
            <div className="h-28 w-28 rounded-xl bg-white border shadow flex items-center justify-center overflow-hidden">
              {companyLogo ? (
                <img
                  src={companyLogo}
                  alt={companyName}
                  className="object-contain h-24 w-24 p-2"
                />
              ) : (
                <div className="bg-blue-600 text-white text-2xl h-full w-full flex items-center justify-center rounded-xl">
                  {companyName ? companyName.charAt(0) : fullName.charAt(0)}
                </div>
              )}
            </div>
            <span className="text-lg font-bold text-gray-900 mt-2 text-center w-full">{companyName}</span>
          </div>
          {/* User info */}
          <div className="flex-1 flex flex-col items-center gap-2">
            <div className="flex flex-col items-center gap-1 w-full">
              <div className="flex items-center gap-2">
                <span className="text-2xl md:text-3xl font-extrabold text-gray-900 leading-tight">{companyName}</span>
                {role && (
                  <Badge variant="secondary" className="text-sm px-3 py-1">{role === 'contractor' ? 'קבלן' : role}</Badge>
                )}
              </div>
              <span className="text-base md:text-lg text-gray-500 mt-1 w-full text-center block mr-4">{email}</span>
            </div>
          </div>
        </div>
      </Card>

      {/* Settings Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Subscription Management */}
        <Card className="hover:shadow-xl transition-shadow border-blue-100">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-blue-700">
              <CreditCard className="h-5 w-5" />
              ניהול מנוי
            </CardTitle>
            <CardDescription>נהל את המנוי, התשלומים והחיובים שלך</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <div>
                <h4 className="font-medium">מנוי ותשלומים</h4>
                <p className="text-sm text-gray-500">צפה בפרטי המנוי, היסטוריית חיובים וסטטיסטיקות שימוש</p>
              </div>
              <Button variant="default" asChild className="bg-blue-600 hover:bg-blue-700 text-white">
                <Link to="/contractor/subscription">
                  <CreditCard className="ml-2 h-4 w-4" />
                  נהל מנוי
                </Link>
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Company Branding */}
        <Card className="hover:shadow-xl transition-shadow border-blue-100">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-blue-700">
              <Palette className="h-5 w-5" />
              מיתוג החברה
            </CardTitle>
            <CardDescription>נהל את המיתוג והמראה של החברה שלך</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <div>
                <h4 className="font-medium">לוגו וזהות חזותית</h4>
                <p className="text-sm text-gray-500">נהל את הלוגו, הצבעים והמראה של החברה</p>
              </div>
              <Button variant="default" asChild className="bg-blue-600 hover:bg-blue-700 text-white">
                <Link to="/contractor/branding">
                  <Palette className="ml-2 h-4 w-4" />
                  נהל מיתוג
                </Link>
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Contact KeyFlow */}
        <Card className="hover:shadow-xl transition-shadow border-blue-100">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-blue-700">
              <MessageCircle className="h-5 w-5" />
              יצירת קשר עם KeyFlow
            </CardTitle>
            <CardDescription>צור קשר עם צוות התמיכה שלנו לקבלת עזרה ותמיכה</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <div>
                <h4 className="font-medium">תמיכה ויצירת קשר</h4>
                <p className="text-sm text-gray-500">צפה בדרכי יצירת קשר עם צוות KeyFlow לקבלת תמיכה</p>
              </div>
              <Button variant="default" asChild className="bg-blue-600 hover:bg-blue-700 text-white">
                <Link to="/contractor/contact">
                  <Phone className="ml-2 h-4 w-4" />
                  פרטי קשר
                </Link>
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Account Actions */}
        <Card className="hover:shadow-xl transition-shadow border-blue-100">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-blue-700">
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
                <Button variant="default" asChild className="bg-blue-600 hover:bg-blue-700 text-white">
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
                <Button variant="destructive" onClick={handleLogout} className="bg-red-600 hover:bg-red-700 text-white">
                  <LogOut className="ml-2 h-4 w-4" />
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
