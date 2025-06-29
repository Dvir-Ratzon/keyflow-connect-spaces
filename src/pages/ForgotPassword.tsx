
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { ArrowRight, Mail, KeyRound } from 'lucide-react';
import { toast } from '@/components/ui/use-toast';

const ForgotPassword = () => {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [emailSent, setEmailSent] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      // Properly construct the redirect URL with the current origin
      const redirectTo = `${window.location.origin}/reset-password`;
      
      console.log('🔄 ForgotPassword - Sending reset email with redirect:', redirectTo);
      
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: redirectTo,
      });

      if (error) {
        console.error('❌ ForgotPassword - Reset email error:', error);
        throw error;
      }

      console.log('✅ ForgotPassword - Reset email sent successfully');
      setEmailSent(true);
      toast({
        title: 'אימייל נשלח בהצלחה',
        description: 'בדוק את תיבת הדואר שלך לקישור איפוס הסיסמה',
      });
    } catch (err: any) {
      console.error('❌ ForgotPassword - Password reset error:', err);
      setError('שגיאה בשליחת אימייל איפוס הסיסמה. נסה שוב.');
    } finally {
      setLoading(false);
    }
  };

  if (emailSent) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center p-4" dir="rtl">
        <div className="w-full max-w-md">
          <div className="text-center mb-8">
            <div className="flex items-center justify-center mb-6">
              <div className="bg-green-500 p-4 rounded-2xl shadow-lg">
                <Mail className="h-10 w-10 text-white" />
              </div>
            </div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">אימייל נשלח</h1>
            <p className="text-gray-600">בדוק את תיבת הדואר שלך</p>
          </div>

          <Card className="shadow-xl border-0 bg-white">
            <CardContent className="p-8">
              <div className="text-center space-y-4">
                <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                  <p className="text-green-800 font-medium">
                    שלחנו לך קישור לאיפוס סיסמה לכתובת:
                  </p>
                  <p className="text-green-700 font-semibold mt-1">{email}</p>
                </div>
                
                <div className="text-sm text-gray-600 space-y-2">
                  <p>לחץ על הקישור בדואר האלקטרוני כדי לאפס את הסיסמה</p>
                  <p>הקישור יפוג תוך 60 דקות</p>
                  <p>אם לא קיבלת את הדואר, בדוק בתיקיית הספאם</p>
                </div>

                <div className="pt-4">
                  <Link
                    to="/auth"
                    className="inline-flex items-center gap-2 text-blue-600 hover:text-blue-500 underline font-medium"
                  >
                    <ArrowRight className="h-4 w-4" />
                    חזור להתחברות
                  </Link>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center p-4" dir="rtl">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="flex items-center justify-center mb-6">
            <div className="bg-blue-500 p-4 rounded-2xl shadow-lg">
              <KeyRound className="h-10 w-10 text-white" />
            </div>
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">שכחתי סיסמה</h1>
          <p className="text-gray-600">הזן את כתובת האימייל שלך</p>
          <p className="text-sm text-gray-500 mt-1">
            נשלח לך קישור לאיפוס הסיסמה
          </p>
        </div>

        <Card className="shadow-xl border-0 bg-white">
          <CardContent className="p-8">
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="email" className="text-right block text-sm font-medium text-gray-700">
                  כתובת אימייל
                </Label>
                <Input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="text-right h-12 border-gray-200 focus:border-blue-500 focus:ring-blue-500 placeholder:text-right"
                  placeholder="הקלד את האימייל שלך כאן..."
                  disabled={loading}
                  dir="rtl"
                />
              </div>

              {error && (
                <Alert variant="destructive" className="text-right">
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}

              <Button
                type="submit"
                className="w-full h-12 bg-blue-500 hover:bg-blue-600 text-white font-medium rounded-lg"
                disabled={loading}
              >
                {loading ? 'שולח...' : 'שלח קישור איפוס'}
              </Button>

              <div className="text-center">
                <Link
                  to="/auth"
                  className="inline-flex items-center gap-2 text-gray-600 hover:text-gray-500 underline font-medium"
                >
                  <ArrowRight className="h-4 w-4" />
                  חזור להתחברות
                </Link>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default ForgotPassword;
