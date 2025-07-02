import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { CreditCard, CheckCircle, FileText, Crown, Zap, Users, Building2, TrendingUp } from 'lucide-react';
import { toast } from 'sonner';

const iconCircle = (Icon: any, color: string) => (
  <span className={`inline-flex items-center justify-center h-12 w-12 rounded-full bg-${color}-50 shadow text-${color}-700 mr-2`}>
    <Icon className="h-6 w-6" />
  </span>
);

const SubscriptionManagement = () => {
  const [loading, setLoading] = useState(false);

  // TODO: קבל נתוני מנוי אמיתיים מהשרת/סטייט גלובלי
  // const subscription = ...
  // const billingHistory = ...

  const handleManagePayment = async () => {
    setLoading(true);
    try {
      toast.info('פיצ\'ר זה יהיה זמין בקרוב - חיבור ל-Stripe');
    } catch (error) {
      toast.error('שגיאה בניהול התשלום');
    } finally {
      setLoading(false);
    }
  };

  const handleCancelSubscription = async () => {
    setLoading(true);
    try {
      toast.info('פיצ\'ר זה יהיה זמין בקרוב - חיבור ל-Stripe');
    } catch (error) {
      toast.error('שגיאה בביטול המנוי');
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'active':
        return <Badge className="bg-green-100 text-green-800 hover:bg-green-100">פעיל</Badge>;
      case 'past_due':
        return <Badge className="bg-orange-100 text-orange-800 hover:bg-orange-100">בפיגור</Badge>;
      case 'canceled':
        return <Badge className="bg-red-100 text-red-800 hover:bg-red-100">בוטל</Badge>;
      default:
        return <Badge className="bg-gray-100 text-gray-800 hover:bg-gray-100">{status}</Badge>;
    }
  };

  const getPaymentStatusBadge = (status: string) => {
    switch (status) {
      case 'paid':
        return <Badge className="bg-green-100 text-green-800 hover:bg-green-100">שולם</Badge>;
      case 'pending':
        return <Badge className="bg-yellow-100 text-yellow-800 hover:bg-yellow-100">ממתין</Badge>;
      case 'failed':
        return <Badge className="bg-red-100 text-red-800 hover:bg-red-100">נכשל</Badge>;
      default:
        return <Badge className="bg-gray-100 text-gray-800 hover:bg-gray-100">{status}</Badge>;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-tr from-blue-50 to-white py-10 px-2 md:px-0 flex flex-col items-center" dir="rtl">
      <div className="w-full max-w-3xl space-y-10 bg-transparent shadow-none p-0">
        {/* Current Plan */}
        <Card className="relative overflow-hidden shadow-2xl border-0 rounded-2xl bg-white/90">
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-500 to-purple-600"></div>
          <CardHeader>
            <CardTitle className="flex items-center gap-3 text-2xl font-bold text-purple-800">
              {iconCircle(Crown, 'purple')}
              המנוי הנוכחי שלך
            </CardTitle>
            <CardDescription className="text-base text-gray-500">נהל את המנוי והתשלום שלך</CardDescription>
          </CardHeader>
          <CardContent>
            {/* כאן יש להציג נתוני מנוי אמיתיים בלבד */}
            {/* דוגמה: אם אין נתונים */}
            <div className="text-center text-gray-400 py-8">
              נתוני מנוי לא זמינים כרגע
            </div>
          </CardContent>
        </Card>

        {/* Billing History */}
        <Card className="shadow-2xl border-0 rounded-2xl bg-white/90">
          <CardHeader>
            <CardTitle className="flex items-center gap-3 text-2xl font-bold text-blue-800">
              {iconCircle(FileText, 'blue')}
              היסטוריית חיובים
            </CardTitle>
            <CardDescription className="text-base text-gray-500">צפה בכל החיובים והחשבוניות שלך</CardDescription>
          </CardHeader>
          <CardContent>
            {/* כאן יש להציג היסטוריית חיובים אמיתית בלבד */}
            <div className="text-center text-gray-400 py-8">
              אין נתוני חיובים זמינים
            </div>
          </CardContent>
        </Card>

        {/* Usage Statistics */}
        <Card className="shadow-2xl border-0 rounded-2xl bg-white/90">
          <CardHeader>
            <CardTitle className="flex items-center gap-3 text-2xl font-bold text-blue-800">
              {iconCircle(TrendingUp, 'teal')}
              סטטיסטיקות שימוש
            </CardTitle>
            <CardDescription className="text-base text-gray-500">נתוני השימוש שלך החודש</CardDescription>
          </CardHeader>
          <CardContent>
            {/* כאן יש להציג סטטיסטיקות אמיתיות בלבד */}
            <div className="text-center text-gray-400 py-8">
              אין נתוני שימוש זמינים
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default SubscriptionManagement;
