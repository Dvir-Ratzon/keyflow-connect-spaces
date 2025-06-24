import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

const TestResetFlow = () => {
  const [testUrl, setTestUrl] = useState('');
  const [testEmail, setTestEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleTestNavigation = () => {
    // Test manual navigation to reset password page
    window.location.href = '/reset-password';
  };

  const handleTestWithTokens = () => {
    // Test with fake tokens
    const fakeUrl = '/reset-password#access_token=fake_token&refresh_token=fake_refresh&type=recovery';
    window.location.href = fakeUrl;
  };

  const handleCustomUrl = () => {
    if (testUrl) {
      window.location.href = testUrl;
    }
  };

  const handleLogCurrentState = () => {
    console.log('=== CURRENT STATE DEBUG ===');
    console.log('Current URL:', window.location.href);
    console.log('Current Path:', window.location.pathname);
    console.log('Current Hash:', window.location.hash);
    console.log('Current Search:', window.location.search);
    console.log('===========================');
  };

  const handleRequestRealReset = async () => {
    if (!testEmail) {
      toast.error('אנא הזן כתובת אימייל');
      return;
    }

    setIsLoading(true);
    try {
      console.log('🔄 Requesting password reset for:', testEmail);

      const { error } = await supabase.auth.resetPasswordForEmail(testEmail, {
        redirectTo: `${window.location.origin}/reset-password`
      });

      if (error) {
        console.error('❌ Reset request error:', error);
        toast.error(`שגיאה: ${error.message}`);
      } else {
        console.log('✅ Reset email sent successfully');
        toast.success('אימייל איפוס סיסמה נשלח! בדוק את תיבת המייל שלך');
      }
    } catch (err) {
      console.error('❌ Unexpected error:', err);
      toast.error('שגיאה בלתי צפויה');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-blue-100 flex items-center justify-center p-4" dir="rtl">
      <div className="w-full max-w-2xl">
        <Card className="shadow-xl border-0 bg-white">
          <CardHeader>
            <CardTitle className="text-center text-2xl font-bold">
              🧪 בדיקת זרימת איפוס סיסמה
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid grid-cols-1 gap-4">
              <Button
                onClick={handleLogCurrentState}
                variant="outline"
                className="w-full"
              >
                הדפס מצב נוכחי לקונסול
              </Button>

              <Button
                onClick={handleTestNavigation}
                className="w-full bg-blue-500 hover:bg-blue-600"
              >
                נווט ל-/reset-password (בלי tokens)
              </Button>

              <Button
                onClick={handleTestWithTokens}
                className="w-full bg-green-500 hover:bg-green-600"
              >
                נווט עם Tokens מזויפים
              </Button>

              <div className="space-y-2">
                <Label htmlFor="customUrl">URL מותאם אישית:</Label>
                <div className="flex gap-2">
                  <Input
                    id="customUrl"
                    value={testUrl}
                    onChange={(e) => setTestUrl(e.target.value)}
                    placeholder="/reset-password#access_token=..."
                    className="flex-1"
                  />
                  <Button onClick={handleCustomUrl} disabled={!testUrl}>
                    נווט
                  </Button>
                </div>
              </div>

              <div className="bg-yellow-50 p-4 rounded-lg border border-yellow-200">
                <h4 className="font-semibold text-yellow-800 mb-2">📧 בדיקה עם איפוס אמיתי</h4>
                <div className="space-y-3">
                  <div className="space-y-2">
                    <Label htmlFor="testEmail">כתובת אימייל לבדיקה:</Label>
                    <Input
                      id="testEmail"
                      type="email"
                      value={testEmail}
                      onChange={(e) => setTestEmail(e.target.value)}
                      placeholder="your-email@example.com"
                      className="text-left"
                      dir="ltr"
                    />
                  </div>
                  <Button
                    onClick={handleRequestRealReset}
                    disabled={isLoading || !testEmail}
                    className="w-full bg-orange-500 hover:bg-orange-600"
                  >
                    {isLoading ? 'שולח...' : 'שלח איפוס סיסמה אמיתי'}
                  </Button>
                </div>
              </div>
            </div>

            <div className="bg-gray-50 p-4 rounded-lg">
              <h3 className="font-semibold mb-2">הוראות לבדיקה:</h3>
              <ol className="list-decimal list-inside space-y-1 text-sm">
                <li>לחץ על "הדפס מצב נוכחי" כדי לראות את המידע בקונסול</li>
                <li>נסה לנווט ל-reset-password בלי tokens</li>
                <li>נסה עם tokens מזויפים</li>
                <li>הזן אימייל אמיתי וקבל קישור איפוס אמיתי</li>
                <li>בדוק מה נכתב בקונסול בכל שלב</li>
              </ol>
            </div>

            <div className="bg-green-50 p-4 rounded-lg border border-green-200">
              <h4 className="font-semibold text-green-800 mb-1">✅ מה שעובד:</h4>
              <ul className="text-green-700 text-sm space-y-1">
                <li>• המערכת מזהה ומציגה דף איפוס סיסמה</li>
                <li>• הלוגיקה מתעדפת איפוס סיסמה על פני דף התחברות</li>
                <li>• הודעות שגיאה ברורות ומועילות</li>
              </ul>
            </div>

            <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
              <h4 className="font-semibold text-blue-800 mb-1">💡 טיפ:</h4>
              <p className="text-blue-700 text-sm">
                פתח את ה-Developer Console (F12) כדי לראות את הלוגים המפורטים
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default TestResetFlow;
