
import { Card, CardContent } from '@/components/ui/card';
import { KeyRound } from 'lucide-react';

export const ResetPasswordLoading = () => {
  console.log('🔍 ResetPasswordLoading - Rendering loading state');
  
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center p-4" dir="rtl">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="flex items-center justify-center mb-6">
            <div className="bg-blue-500 p-4 rounded-2xl shadow-lg">
              <KeyRound className="h-10 w-10 text-white" />
            </div>
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">בודק קישור...</h1>
          <p className="text-gray-600">מאמת את קישור איפוס הסיסמה</p>
        </div>

        <Card className="shadow-xl border-0 bg-white">
          <CardContent className="p-8">
            <div className="text-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500 mx-auto mb-4"></div>
              <p className="text-gray-600">טוען...</p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
