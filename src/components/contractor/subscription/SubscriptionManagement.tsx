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

  // Mock data - in production this will come from Stripe
  const subscription = {
    plan: 'KeyFlow Pro',
    status: 'active',
    currentPeriodEnd: '2025-02-15',
    amount: 99,
    currency: 'ILS',
    nextBillingDate: '2025-02-15',
    paymentMethod: '**** **** **** 4242',
    cardBrand: 'visa'
  };

  const billingHistory = [
    {
      id: '1',
      date: '2025-01-15',
      amount: 99,
      status: 'paid',
      description: 'KeyFlow Pro - תשלום חודשי',
      invoiceUrl: '#'
    },
    {
      id: '2',
      date: '2024-12-15',
      amount: 99,
      status: 'paid',
      description: 'KeyFlow Pro - תשלום חודשי',
      invoiceUrl: '#'
    },
    {
      id: '3',
      date: '2024-11-15',
      amount: 99,
      status: 'paid',
      description: 'KeyFlow Pro - תשלום חודשי',
      invoiceUrl: '#'
    }
  ];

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
      <div className="w-full max-w-3xl space-y-10">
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
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <span className="text-base text-gray-600">תוכנית</span>
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-lg">{subscription.plan}</span>
                    {getStatusBadge(subscription.status)}
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-base text-gray-600">מחיר חודשי</span>
                  <span className="font-semibold text-lg">₪{subscription.amount} / חודש</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-base text-gray-600">תאריך חיוב הבא</span>
                  <span className="font-medium">{subscription.nextBillingDate}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-base text-gray-600">אמצעי תשלום</span>
                  <div className="flex items-center gap-2">
                    <CreditCard className="h-5 w-5 text-gray-500" />
                    <span className="font-medium">{subscription.paymentMethod}</span>
                  </div>
                </div>
              </div>
              <div className="space-y-4">
                <div className="bg-gradient-to-br from-blue-50 to-purple-50 rounded-xl p-6 shadow">
                  <h4 className="font-semibold text-lg mb-3 flex items-center gap-2 text-purple-800">
                    <Zap className="h-6 w-6 text-purple-600" />
                    כלול במנוי
                  </h4>
                  <div className="space-y-3">
                    <div className="flex items-center gap-2 text-base">
                      <CheckCircle className="h-5 w-5 text-green-600" />
                      <span>דיירים ללא הגבלה</span>
                    </div>
                    <div className="flex items-center gap-2 text-base">
                      <CheckCircle className="h-5 w-5 text-green-600" />
                      <span>פרוייקטים ללא הגבלה</span>
                    </div>
                    <div className="flex items-center gap-2 text-base">
                      <CheckCircle className="h-5 w-5 text-green-600" />
                      <span>בקשות שירות ללא הגבלה</span>
                    </div>
                    <div className="flex items-center gap-2 text-base">
                      <CheckCircle className="h-5 w-5 text-green-600" />
                      <span>מיתוג מותאם אישית</span>
                    </div>
                    <div className="flex items-center gap-2 text-base">
                      <CheckCircle className="h-5 w-5 text-green-600" />
                      <span>תמיכה מלאה</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <Separator className="my-8" />
            <div className="flex flex-col sm:flex-row gap-4">
              <Button
                onClick={handleManagePayment}
                disabled={loading}
                className="flex-1 bg-blue-600 hover:bg-blue-700 text-white rounded-full px-6 py-2 text-lg shadow"
              >
                <CreditCard className="ml-2 h-5 w-5" />
                נהל אמצעי תשלום
              </Button>
              <Button
                variant="outline"
                onClick={handleCancelSubscription}
                disabled={loading}
                className="flex-1 text-red-600 border-red-200 hover:bg-red-50 rounded-full px-6 py-2 text-lg shadow"
              >
                ביטול מנוי
              </Button>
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
            <div className="space-y-4">
              {billingHistory.map((bill) => (
                <div key={bill.id} className="flex items-center justify-between p-4 border rounded-xl hover:bg-blue-50 transition-colors shadow-sm">
                  <div className="flex items-center gap-4">
                    <div className="flex items-center justify-center w-12 h-12 bg-blue-100 rounded-full">
                      <FileText className="h-6 w-6 text-blue-600" />
                    </div>
                    <div>
                      <p className="font-medium text-lg">{bill.description}</p>
                      <p className="text-sm text-gray-600">{bill.date}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="text-left">
                      <p className="font-semibold text-lg">₪{bill.amount}</p>
                      {getPaymentStatusBadge(bill.status)}
                    </div>
                    <Button variant="ghost" size="sm" className="rounded-full px-4 py-1 text-blue-700 hover:bg-blue-100">
                      הורד חשבונית
                    </Button>
                  </div>
                </div>
              ))}
            </div>
            {billingHistory.length === 0 && (
              <div className="text-center py-8 text-gray-500">
                <FileText className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>אין היסטוריית חיובים עדיין</p>
              </div>
            )}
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
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 justify-center min-h-[180px]">
              <div className="text-center p-6 bg-green-50 rounded-xl shadow flex flex-col items-center">
                <Building2 className="h-10 w-10 mb-2 text-green-600" />
                <p className="text-3xl font-bold text-green-800">3</p>
                <p className="text-base text-green-600">פרוייקטים</p>
              </div>
              <div className="text-center p-6 bg-blue-50 rounded-xl shadow flex flex-col items-center">
                <Users className="h-10 w-10 mb-2 text-blue-600" />
                <p className="text-3xl font-bold text-blue-800">24</p>
                <p className="text-base text-blue-600">דיירים פעילים</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default SubscriptionManagement;
