
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { CheckCircle } from 'lucide-react';

interface ResetPasswordSuccessProps {
  onNavigateToAuth: () => void;
}

export const ResetPasswordSuccess = ({ onNavigateToAuth }: ResetPasswordSuccessProps) => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center p-4" dir="rtl">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="flex items-center justify-center mb-6">
            <div className="bg-green-500 p-4 rounded-2xl shadow-lg">
              <CheckCircle className="h-10 w-10 text-white" />
            </div>
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">הסיסמה שונתה</h1>
          <p className="text-gray-600">הסיסמה עודכנה בהצלחה</p>
        </div>

        <Card className="shadow-xl border-0 bg-white">
          <CardContent className="p-8">
            <div className="text-center space-y-4">
              <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                <p className="text-green-800 font-medium">
                  הסיסמה שלך שונתה בהצלחה!
                </p>
                <p className="text-green-700 text-sm mt-1">
                  כעת תוכל להתחבר עם הסיסמה החדשה
                </p>
              </div>
              
              <p className="text-sm text-gray-600">
                תועבר אוטומטית לדף ההתחברות בעוד מספר שניות...
              </p>

              <Button
                onClick={onNavigateToAuth}
                className="w-full h-12 bg-green-500 hover:bg-green-600 text-white font-medium"
              >
                המשך להתחברות
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
