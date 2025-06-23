
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Mail } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

const ForgotPassword = () => {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [emailSent, setEmailSent] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: 'https://keyflow-connect-spaces.lovable.app/reset-password'
      });

      if (error) {
        toast.error('שגיאה בשליחת הקישור: ' + error.message);
      } else {
        setEmailSent(true);
        toast.success('קישור לאיפוס הסיסמה נשלח לאימייל שלך');
      }
    } catch (error) {
      toast.error('אירעה שגיאה לא צפויה');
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
            <h1 className="text-3xl font-bold text-gray-900 mb-2">הקישור נשלח!</h1>
            <p className="text-gray-600">בדוק את תיבת האימייל שלך</p>
          </div>
          
          <Card className="shadow-xl border-0 bg-white">
            <CardContent className="p-8">
              <div className="text-center space-y-4">
                <p className="text-gray-700">
                  שלחנו קישור לאיפוס הסיסמה לכתובת האימייל שלך.
                </p>
                <p className="text-gray-600 text-sm">
                  אם לא קיבלת את האימייל, בדוק בתיקיית הספאם או נסה שוב.
                </p>
                <div className="pt-4">
                  <Link 
                    to="/auth" 
                    className="text-green-600 hover:text-green-500 underline font-medium"
                  >
                    חזור לדף הכניסה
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
            <div className="bg-green-500 p-4 rounded-2xl shadow-lg">
              <Mail className="h-10 w-10 text-white" />
            </div>
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">איפוס סיסמה לחשבון</h1>
          <p className="text-gray-600">הזן את כתובת האימייל שלך</p>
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
                  className="text-right h-12 border-gray-200 focus:border-green-500 focus:ring-green-500"
                  placeholder="הקלד את האימייל שלך כאן..."
                  disabled={loading}
                  dir="rtl"
                />
              </div>

              <Button 
                type="submit" 
                className="w-full h-12 bg-green-500 hover:bg-green-600 text-white font-medium rounded-lg" 
                disabled={loading}
              >
                {loading ? 'שולח...' : 'שלח לי קישור לאיפוס הסיסמה'}
              </Button>

              <div className="text-center">
                <Link 
                  to="/auth" 
                  className="text-sm text-green-600 hover:text-green-500 underline font-medium"
                >
                  חזור לדף הכניסה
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
