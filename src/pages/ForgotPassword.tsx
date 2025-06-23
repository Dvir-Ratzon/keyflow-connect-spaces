
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { User } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

const ForgotPassword = () => {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      console.log('Sending password reset email to:', email);
      console.log('Current origin:', window.location.origin);
      
      const redirectUrl = `${window.location.origin}/reset-password`;
      console.log('Using redirect URL:', redirectUrl);

      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: redirectUrl
      });

      if (error) {
        console.error('Password reset error:', error);
        throw error;
      }

      console.log('Password reset email sent successfully');
      setSuccess(true);
      toast.success('קישור לאיפוס סיסמה נשלח לאימייל שלך');
    } catch (err: any) {
      console.error('Password reset error:', err);
      setError(err.message || 'שגיאה בשליחת הקישור');
      toast.error('שגיאה בשליחת הקישור');
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center p-4" dir="rtl">
        <div className="w-full max-w-md">
          <div className="text-center mb-8">
            <div className="flex items-center justify-center mb-6">
              <div className="bg-green-500 p-4 rounded-2xl shadow-lg">
                <User className="h-10 w-10 text-white" />
              </div>
            </div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">קישור נשלח בהצלחה</h1>
            <p className="text-gray-600">בדוק את תיבת המייל שלך</p>
          </div>
          
          <Card className="shadow-xl border-0 bg-white">
            <CardContent className="p-8">
              <div className="text-center space-y-4">
                <p className="text-gray-700">
                  שלחנו לך קישור לאיפוס סיסמה לכתובת המייל:
                </p>
                <p className="font-medium text-green-600">{email}</p>
                <p className="text-sm text-gray-500">
                  לחץ על הקישור במייל כדי לאפס את הסיסמה שלך
                </p>
                
                <div className="pt-4">
                  <Link 
                    to="/auth"
                    className="text-sm text-green-600 hover:text-green-500 underline font-medium"
                  >
                    חזור לדף ההתחברות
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
              <User className="h-10 w-10 text-white" />
            </div>
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">איפוס סיסמה לחשבון</h1>
          <p className="text-gray-600">הזן את האימייל שלך</p>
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
                  className="text-right h-12 border-gray-200 focus:border-green-500 focus:ring-green-500"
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
                  className="text-sm text-green-600 hover:text-green-500 underline font-medium"
                >
                  חזור לדף ההתחברות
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
