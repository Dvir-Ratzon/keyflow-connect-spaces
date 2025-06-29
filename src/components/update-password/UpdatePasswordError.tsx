
import { Link } from 'react-router-dom';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { AlertCircle, ArrowRight } from 'lucide-react';

interface UpdatePasswordErrorProps {
  error: string;
}

export const UpdatePasswordError = ({ error }: UpdatePasswordErrorProps) => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center p-4" dir="rtl">
      <div className="w-full max-w-md">
        <Card className="shadow-xl border-0 bg-white">
          <CardContent className="p-8 text-center">
            <div className="flex items-center justify-center mb-6">
              <div className="bg-red-500 p-4 rounded-2xl shadow-lg">
                <AlertCircle className="h-10 w-10 text-white" />
              </div>
            </div>
            
            <h1 className="text-2xl font-bold text-gray-900 mb-4">
              שגיאה בעדכון הסיסמה
            </h1>
            
            <p className="text-gray-600 mb-6 leading-relaxed">
              {error}
            </p>
            
            <div className="space-y-3">
              <Link
                to="/forgot-password"
                className="w-full inline-flex items-center justify-center px-4 py-3 bg-blue-500 hover:bg-blue-600 text-white font-medium rounded-lg transition-colors"
              >
                בקש קישור חדש
                <ArrowRight className="mr-2 h-4 w-4" />
              </Link>
              
              <Link
                to="/auth"
                className="w-full text-sm text-gray-600 hover:text-gray-800 underline"
              >
                חזרה לדף התחברות
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
