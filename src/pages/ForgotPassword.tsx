
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { User, ArrowRight } from 'lucide-react';

const ForgotPassword = () => {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) {
      setError('אנא הכנס כתובת דוא"ל');
      return;
    }

    setLoading(true);
    setError('');

    try {
      console.log('Sending reset password email...');

      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: 'https://keyflow-connect-spaces.lovable.app/reset-password'
      });

      if (error) {
        console.error('Reset password error:', error);
        setError('שגיאה בשליחת הודעת איפוס סיסמה');
      } else {
        setSent(true);
        toast.success('הודעת איפוס סיסמה נשלחה לדוא"ל שלך');
      }
    } catch (err) {
      console.error('Unexpected error:', err);
      setError('שגיאה בשליחת הודעת איפוס סיסמה');
    } finally {
      setLoading(false);
    }
  };

  if (sent) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center p-4" dir="rtl">
        <div className="w-full max-w-md">
          <div className="text-center mb-8">
            <div className="flex items-center justify-center mb-6">
              <div className="bg-green-500 p-4 rounded-2xl shadow-lg">
                <User className="h-10 w-10 text-white" />
              </div>
            </div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">הודעה נשלחה</h1>
            <p className="text-gray-600">KeyFlow</p>
          </div>
          
          <Card className="shadow-xl border-0 bg-white">
            <CardContent className="p-8 text-center">
              <div className="mb-6">
                <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <svg className="w-8 h-8 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                </div>
                <h2 className="text-xl font-bold text-gray-900 mb-2">הודעה נשלחה בהצלחה!</h2>
                <p className="text-gray-600 mb-4">
                  שלחנו לך קישור לאיפוס סיסמה לכתובת: <strong>{email}</strong>
                </p>
                <p className="text-sm text-gray-500">
                  בדוק את תיבת הדוא"ל שלך ולחץ על הקישור לאיפוס הסיסמה
                </p>
              </div>
              
              <Link to="/auth">
                <Button className="w-full" variant="outline">
                  <ArrowRight className="w-4 h-4 ml-2" />
                  חזור לעמוד ההתחברות
                </Button>
              </Link>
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
              <User className="h-10 w-10 text-white" />
            </div>
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">איפוס סיסמה לחשבון</h1>
          <p className="text-gray-600">KeyFlow</p>
          <p className="text-sm text-gray-500 mt-1">
            אנא הזן את כתובת האימייל שלך ונשלח לך קישור לאיפוס הסיסמה
          </p>
        </div>
        
        <Card className="shadow-xl border-0 bg-white">
          <CardContent className="p-8">
            <form onSubmit={handleSubmit} className="space-y-6" dir="rtl">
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
                  className="text-right h-12 border-gray-200 focus:border-green-500 focus:ring-green-500 placeholder:text-right"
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
                className="w-full h-12 bg-green-500 hover:bg-green-600 text-white font-medium rounded-lg"
                disabled={loading}
              >
                {loading ? 'שולח...' : 'שלח לי קישור לאיפוס הסיסמה'}
              </Button>

              <div className="text-center">
                <Link 
                  to="/auth"
                  className="text-sm text-gray-500 hover:text-gray-700 underline"
                >
                  חזור לעמוד ההתחברות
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
