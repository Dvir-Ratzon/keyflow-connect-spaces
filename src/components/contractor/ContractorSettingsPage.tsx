import { useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { useContractorBranding } from '@/hooks/useContractorBranding';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { LogOut, Palette, CreditCard, Lock, HelpCircle, User } from 'lucide-react';

const TABS = [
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

  const handleTabClick = async (key: string) => {
    if (key === 'logout') {
      await signOut();
      return;
    }
    setSelected(key);
  };

  return (
    <div className="max-w-3xl mx-auto py-10 px-4" dir="rtl">
      {/* Logo and company name */}
      <div className="flex flex-col items-center gap-2 mb-8">
        <div className="h-24 w-24 rounded-xl bg-white border shadow flex items-center justify-center overflow-hidden">
          {companyLogo ? (
            <img src={companyLogo} alt={companyName} className="object-contain h-20 w-20 p-2" />
          ) : (
            <div className="bg-blue-600 text-white text-3xl h-full w-full flex items-center justify-center rounded-xl">
              {companyName ? companyName.charAt(0) : '?'}
            </div>
          )}
        </div>
        <span className="text-xl font-bold text-gray-900 text-center w-full">{companyName}</span>
        {role && (
          <Badge variant="secondary" className="text-base px-4 py-1">{role === 'contractor' ? 'קבלן' : role}</Badge>
        )}
      </div>

      {/* Tabs Bar */}
      <div className="flex justify-center gap-2 md:gap-6 mb-8 border-b">
        {TABS.map(tab => (
          <button
            key={tab.key}
            className={`px-4 py-2 text-lg font-medium border-b-2 transition flex items-center gap-2 rounded-t-md
              ${selected === tab.key ? 'border-blue-600 text-blue-700 bg-blue-50' : 'border-transparent text-gray-500 hover:text-blue-700 hover:bg-blue-50'}
              ${tab.destructive ? 'text-red-600 hover:text-red-700' : ''}
            `}
            onClick={() => handleTabClick(tab.key)}
          >
            <tab.icon className={`h-5 w-5 ${tab.destructive ? 'text-red-500' : 'text-blue-700'}`} />
            {tab.label}
          </button>
        ))}
      </div>

      {/* Main Content */}
      <Card className="p-0 shadow-lg border-0 bg-white min-h-[300px] flex flex-col">
        <CardHeader>
          <CardTitle className="text-2xl font-bold text-blue-900">
            {TABS.find((c) => c.key === selected)?.label}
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
    </div>
  );
};

export default ContractorSettingsPage;
