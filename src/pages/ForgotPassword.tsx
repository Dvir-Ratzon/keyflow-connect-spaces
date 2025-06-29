
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Mail, ArrowRight, CheckCircle } from 'lucide-react';
import { useForgotPassword } from '@/hooks/useForgotPassword';

const ForgotPassword = () => {
  const [email, setEmail] = useState('');
  const { isLoading, error, success, sendPasswordResetEmail } = useForgotPassword();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    
    await sendPasswordResetEmail(email.trim());
  };

  if (success) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center p-4" dir="rtl">
        <div className="w-full max-w-md">
          <Card className="shadow-xl border-0 bg-white">
            <CardContent className="p-8 text-center">
              <div className="flex items-center justify-center mb-6">
                <div className="bg-green-500 p-4 rounded-2xl shadow-lg">
                  <CheckCircle className="h-10 w-10 text-white" />
                </div>
              </div>
              
              <h1 className="text-2xl font-bold text-gray-900 mb-4">
                האימייל נשלח בהצלחה!
              </h1>
              
              <p className="text-gray-600 mb-6 leading-relaxed">
                נשלח קישור לעדכון הסיסמה לכתובת:
                <br />
                <span className="font-medium text-gray-900">{email}</span>
              </p>
              
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
                <p className="text-sm text-blue-800 leading-relaxed">
                  אנא בדוק את תיבת האימייל שלך (כולל תיקיית הספאם) ולחץ על הקישור כדי לעדכן את הסיסמה.
                </p>
              </div>

              <div className="space-y-3">
                <Link
                  to="/auth"
                  className="w-full inline-flex items-center justify-center px-4 py-3 bg-green-500 hover:bg-green-600 text-white font-medium rounded-lg transition-colors"
                >
                  חזרה לדף התחברות
                  <ArrowRight className="mr-2 h-4 w-4" />
                </Link>
                
                <button
                  onClick={() => window.location.reload()}
                  className="w-full text-sm text-gray-600 hover:text-gray-800 underline"
                >
                  שלח שוב אימייל
                </button>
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
              <Mail className="h-10 w-10 text-white" />
            </div>
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">שכחתי סיסמה</h1>
          <p className="text-gray-600">
            הזן את כתובת האימייל שלך ונשלח לך קישור לעדכון הסיסמה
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
                  placeholder="הקלד את כתובת האימייל שלך"
                  disabled={isLoading}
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
                disabled={isLoading || !email.trim()}
              >
                {isLoading ? 'שולח...' : 'שלח קישור לעדכון סיסמה'}
              </Button>

              <div className="text-center space-y-3">
                <Link
                  to="/auth"
                  className="text-sm text-gray-600 hover:text-gray-800 underline font-medium block"
                >
                  חזרה לדף התחברות
                </Link>
                
                <Link
                  to="/login-contractor"
                  className="text-sm text-blue-600 hover:text-blue-500 underline font-medium block"
                >
                  התחברות כקבלן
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
