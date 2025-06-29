
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { ArrowRight, Mail, CheckCircle } from 'lucide-react';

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
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/reset-password`,
      });
      
      if (error) {
        setError('שגיאה בשליחת המייל. אנא בדוק את כתובת האימייל ונסה שוב.');
      } else {
        setSuccess(true);
      }
    } catch (err) {
      setError('שגיאה בשליחת המייל. אנא נסה שוב מאוחר יותר.');
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center p-4" dir="rtl">
        <Card className="w-full max-w-md shadow-xl border-0">
          <CardHeader className="text-center pb-6">
            <div className="flex justify-center mb-4">
              <div className="bg-green-100 p-3 rounded-full">
                <CheckCircle className="h-8 w-8 text-green-600" />
              </div>
            </div>
            <CardTitle className="text-2xl font-bold text-gray-900">
              בקשה נשלחה בהצלחה
            </CardTitle>
          </CardHeader>
          <CardContent className="text-center space-y-6">
            <div className="space-y-2">
              <p className="text-gray-600">
                נשלח לך מייל עם קישור לאיפוס הסיסמה
              </p>
              <p className="text-sm text-gray-500">
                אנא בדוק את תיבת הדואר שלך (כולל תיקיית הספאם) ולחץ על הקישור
              </p>
            </div>
            
            <div className="pt-4">
              <Link to="/auth">
                <Button className="w-full bg-green-500 hover:bg-green-600 text-white">
                  <ArrowRight className="h-4 w-4 ml-2" />
                  חזור לעמוד הכניסה
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center p-4" dir="rtl">
      <Card className="w-full max-w-md shadow-xl border-0">
        <CardHeader className="text-center pb-6">
          <div className="flex justify-center mb-4">
            <div className="bg-blue-100 p-3 rounded-full">
              <Mail className="h-8 w-8 text-blue-600" />
            </div>
          </div>
          <CardTitle className="text-2xl font-bold text-gray-900">
            איפוס סיסמה
          </CardTitle>
          <p className="text-gray-600 mt-2">
            הכנס את כתובת האימייל שלך ונשלח לך קישור לאיפוס הסיסמה
          </p>
        </CardHeader>
        
        <CardContent>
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
                className="text-right h-12 border-gray-200 focus:border-blue-500 focus:ring-blue-500"
                placeholder="הכנס את כתובת האימייל שלך"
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
              className="w-full h-12 bg-blue-500 hover:bg-blue-600 text-white font-medium"
              disabled={loading || !email}
            >
              {loading ? 'שולח...' : 'שלח קישור איפוס'}
            </Button>

            <div className="text-center">
              <Link
                to="/auth"
                className="text-sm text-gray-600 hover:text-gray-800 underline"
              >
                חזור לעמוד הכניסה
              </Link>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
};

export default ForgotPassword;
