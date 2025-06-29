
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { AlertTriangle, RefreshCcw } from 'lucide-react';

interface ResetPasswordErrorProps {
  error: string;
  onRequestNewLink: () => void;
  onNavigateToAuth: () => void;
}

export const ResetPasswordError = ({ error, onRequestNewLink, onNavigateToAuth }: ResetPasswordErrorProps) => {
  console.log('🔍 ResetPasswordError - Rendering with error:', error);
  console.log('🔍 ResetPasswordError - Props:', { 
    hasError: !!error, 
    hasOnRequestNewLink: !!onRequestNewLink, 
    hasOnNavigateToAuth: !!onNavigateToAuth 
  });

  // Ensure we always have an error message
  const errorMessage = error || 'קישור איפוס הסיסמה לא תקין';

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center p-4" dir="rtl">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="flex items-center justify-center mb-6">
            <div className="bg-orange-500 p-4 rounded-2xl shadow-lg">
              <AlertTriangle className="h-10 w-10 text-white" />
            </div>
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">בעיה בקישור</h1>
          <p className="text-gray-600">קישור איפוס הסיסמה לא תקין</p>
        </div>

        <Card className="shadow-xl border-0 bg-white">
          <CardContent className="p-8">
            <div className="text-center space-y-6">
              <Alert variant="destructive">
                <AlertTriangle className="h-4 w-4" />
                <AlertDescription className="text-right">
                  {errorMessage}
                </AlertDescription>
              </Alert>

              <div className="space-y-4">
                <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                  <h3 className="font-medium text-yellow-800 mb-2">מה יכול לעזור?</h3>
                  <ul className="text-sm text-yellow-700 space-y-1 text-right">
                    <li>• לוודא שלחצת על הקישור תוך שעה מקבלת המייל</li>
                    <li>• לוודא שלא השתמשת בקישור בעבר</li>
                    <li>• לבקש קישור איפוס חדש</li>
                    <li>• לבדוק את תיקיית הספאם במייל</li>
                  </ul>
                </div>

                <div className="space-y-3">
                  <Button
                    onClick={onRequestNewLink}
                    className="w-full h-12 bg-blue-500 hover:bg-blue-600 text-white font-medium"
                  >
                    <RefreshCcw className="h-4 w-4 ml-2" />
                    בקש קישור איפוס חדש
                  </Button>

                  <Button
                    onClick={onNavigateToAuth}
                    variant="outline"
                    className="w-full h-12"
                  >
                    חזור לדף הכניסה
                  </Button>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
