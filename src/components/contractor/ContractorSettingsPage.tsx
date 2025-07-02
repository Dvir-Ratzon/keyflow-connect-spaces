import { useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { useContractorBranding } from '@/hooks/useContractorBranding';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { LogOut, Palette, CreditCard, Lock, HelpCircle, User } from 'lucide-react';

const SIDEBAR_CATEGORIES = [
  { key: 'profile', label: 'פרופיל', icon: User },
  { key: 'branding', label: 'מיתוג', icon: Palette },
  { key: 'subscription', label: 'תשלומים', icon: CreditCard },
  { key: 'security', label: 'אבטחה', icon: Lock },
  { key: 'support', label: 'עזרה', icon: HelpCircle },
  { key: 'logout', label: 'התנתקות', icon: LogOut, destructive: true },
];

const ContractorSettingsPage = () => {
  const { profile, signOut } = useAuth();
  const { branding } = useContractorBranding();
  const [selected, setSelected] = useState('profile');

  const companyName = branding?.company_name || profile?.company_name || '';
  const companyLogo = branding?.company_logo_url || profile?.company_logo_url || '';
  const role = profile?.role || '';

  const handleSidebarClick = async (key: string) => {
    if (key === 'logout') {
      await signOut();
      return;
    }
    setSelected(key);
  };

  return (
    <div className="max-w-5xl mx-auto py-10 px-2 md:px-0 flex flex-col md:flex-row gap-8" dir="rtl">
      {/* Sidebar */}
      <aside className="w-full md:w-64 flex-shrink-0">
        <Card className="p-0 bg-gradient-to-tr from-blue-50 to-white border-0 shadow-lg">
          <div className="flex flex-col items-center gap-4 p-8">
            <div className="h-24 w-24 rounded-xl bg-white border shadow flex items-center justify-center overflow-hidden">
              {companyLogo ? (
                <img src={companyLogo} alt={companyName} className="object-contain h-20 w-20 p-2" />
              ) : (
                <div className="bg-blue-600 text-white text-3xl h-full w-full flex items-center justify-center rounded-xl">
                  {companyName ? companyName.charAt(0) : '?'}
                </div>
              )}
            </div>
            <span className="text-lg font-bold text-gray-900 text-center w-full">{companyName}</span>
            {role && (
              <Badge variant="secondary" className="text-base px-4 py-1">{role === 'contractor' ? 'קבלן' : role}</Badge>
            )}
          </div>
          <nav className="flex flex-col gap-1 px-4 pb-6">
            {SIDEBAR_CATEGORIES.map(({ key, label, icon: Icon, destructive }) => (
              <button
                key={key}
                className={`flex items-center gap-3 rounded-lg px-4 py-3 text-right transition font-medium text-base hover:bg-blue-100 focus:bg-blue-200 outline-none ${
                  selected === key ? 'bg-blue-200 text-blue-900 font-bold' : ''
                } ${destructive ? 'text-red-600 hover:bg-red-100' : ''}`}
                onClick={() => handleSidebarClick(key)}
              >
                <Icon className={`h-5 w-5 ${destructive ? 'text-red-500' : 'text-blue-700'}`} />
                <span>{label}</span>
              </button>
            ))}
          </nav>
        </Card>
      </aside>

      {/* Main Content */}
      <main className="flex-1 min-w-0">
        <Card className="p-0 shadow-lg border-0 bg-white min-h-[400px] flex flex-col">
          <CardHeader>
            <CardTitle className="text-2xl font-bold text-blue-900">
              {SIDEBAR_CATEGORIES.find((c) => c.key === selected)?.label}
            </CardTitle>
          </CardHeader>
          <CardContent className="flex-1 flex flex-col justify-center items-center text-gray-700 text-lg">
            {selected === 'profile' && <div>הגדרות פרופיל (כאן יופיע טופס/מידע פרופיל)</div>}
            {selected === 'branding' && <div>הגדרות מיתוג (כאן יופיעו אפשרויות מיתוג החברה)</div>}
            {selected === 'subscription' && <div>הגדרות תשלומים ומנוי (כאן יופיעו פרטי מנוי/תשלום)</div>}
            {selected === 'security' && <div>הגדרות אבטחה (כאן יופיעו אפשרויות אבטחה/שינוי סיסמה)</div>}
            {selected === 'support' && <div>עזרה ותמיכה (כאן יופיעו פרטי יצירת קשר/עזרה)</div>}
            {selected === 'logout' && <div>מתנתק...</div>}
          </CardContent>
        </Card>
      </main>
    </div>
  );
};

export default ContractorSettingsPage;
