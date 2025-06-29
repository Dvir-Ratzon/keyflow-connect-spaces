
import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { CreditCard, CheckCircle, Clock, FileText, Crown, Zap, Users, Building2, TrendingUp } from 'lucide-react';
import { toast } from 'sonner';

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
      // Future: Redirect to Stripe customer portal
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
      // Future: Cancel subscription via Stripe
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
    <div className="space-y-6" dir="rtl">
      {/* Current Plan */}
      <Card className="relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-500 to-purple-600"></div>
        <CardHeader>
          <CardTitle className="flex items-center gap-3">
            <Crown className="h-6 w-6 text-purple-600" />
            המנוי הנוכחי שלך
          </CardTitle>
          <CardDescription>נהל את המנוי והתשלום שלך</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">תוכנית</span>
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-lg">{subscription.plan}</span>
                  {getStatusBadge(subscription.status)}
                </div>
              </div>
              
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">מחיר חודשי</span>
                <span className="font-semibold text-lg">
                  ₪{subscription.amount} / חודש
                </span>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">תאריך חיוב הבא</span>
                <span className="font-medium">{subscription.nextBillingDate}</span>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">אמצעי תשלום</span>
                <div className="flex items-center gap-2">
                  <CreditCard className="h-4 w-4 text-gray-500" />
                  <span className="font-medium">{subscription.paymentMethod}</span>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <div className="bg-gradient-to-br from-blue-50 to-purple-50 rounded-lg p-4">
                <h4 className="font-semibold text-lg mb-3 flex items-center gap-2">
                  <Zap className="h-5 w-5 text-purple-600" />
                  כלול במנוי
                </h4>
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-sm">
                    <CheckCircle className="h-4 w-4 text-green-600" />
                    <span>דיירים ללא הגבלה</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <CheckCircle className="h-4 w-4 text-green-600" />
                    <span>פרוייקטים ללא הגבלה</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <CheckCircle className="h-4 w-4 text-green-600" />
                    <span>בקשות שירות ללא הגבלה</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <CheckCircle className="h-4 w-4 text-green-600" />
                    <span>מיתוג מותאם אישית</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <CheckCircle className="h-4 w-4 text-green-600" />
                    <span>תמיכה מלאה</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <Separator className="my-6" />

          <div className="flex flex-col sm:flex-row gap-3">
            <Button
              onClick={handleManagePayment}
              disabled={loading}
              className="flex-1"
            >
              <CreditCard className="ml-2 h-4 w-4" />
              נהל אמצעי תשלום
            </Button>
            <Button
              variant="outline"
              onClick={handleCancelSubscription}
              disabled={loading}
              className="flex-1 text-red-600 border-red-200 hover:bg-red-50"
            >
              ביטול מנוי
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Billing History */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5" />
            היסטוריית חיובים
          </CardTitle>
          <CardDescription>צפה בכל החיובים והחשבוניות שלך</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {billingHistory.map((bill) => (
              <div key={bill.id} className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50 transition-colors">
                <div className="flex items-center gap-4">
                  <div className="flex items-center justify-center w-10 h-10 bg-blue-100 rounded-full">
                    <FileText className="h-5 w-5 text-blue-600" />
                  </div>
                  <div>
                    <p className="font-medium">{bill.description}</p>
                    <p className="text-sm text-gray-600">{bill.date}</p>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <div className="text-left">
                    <p className="font-semibold">₪{bill.amount}</p>
                    {getPaymentStatusBadge(bill.status)}
                  </div>
                  <Button variant="ghost" size="sm">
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
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="h-5 w-5" />
            סטטיסטיקות שימוש
          </CardTitle>
          <CardDescription>נתוני השימוש שלך החודש</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="text-center p-4 bg-blue-50 rounded-lg">
              <Users className="h-8 w-8 mx-auto mb-2 text-blue-600" />
              <p className="text-2xl font-bold text-blue-800">24</p>
              <p className="text-sm text-blue-600">דיירים פעילים</p>
            </div>
            <div className="text-center p-4 bg-green-50 rounded-lg">
              <Building2 className="h-8 w-8 mx-auto mb-2 text-green-600" />
              <p className="text-2xl font-bold text-green-800">3</p>
              <p className="text-sm text-green-600">פרוייקטים</p>
            </div>
            <div className="text-center p-4 bg-purple-50 rounded-lg">
              <FileText className="h-8 w-8 mx-auto mb-2 text-purple-600" />
              <p className="text-2xl font-bold text-purple-800">47</p>
              <p className="text-sm text-purple-600">בקשות השירות החודש</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default SubscriptionManagement;
