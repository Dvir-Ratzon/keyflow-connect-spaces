
import { Link } from 'react-router-dom';
import { Card, CardContent } from '@/components/ui/card';
import { CheckCircle, ArrowRight } from 'lucide-react';

export const UpdatePasswordSuccess = () => {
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
              הסיסמה עודכנה בהצלחה!
            </h1>
            
            <p className="text-gray-600 mb-6 leading-relaxed">
              הסיסמה שלך עודכנה בהצלחה. אתה יכול כעת להתחבר עם הסיסמה החדשה.
            </p>
            
            <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-6">
              <p className="text-sm text-green-800">
                אתה מועבר אוטומטית לדף ההתחברות תוך מספר שניות...
              </p>
            </div>

            <Link
              to="/auth"
              className="w-full inline-flex items-center justify-center px-4 py-3 bg-green-500 hover:bg-green-600 text-white font-medium rounded-lg transition-colors"
            >
              התחבר עכשיו
              <ArrowRight className="mr-2 h-4 w-4" />
            </Link>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
