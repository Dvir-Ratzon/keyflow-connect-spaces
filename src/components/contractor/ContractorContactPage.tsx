
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Mail, Phone, Clock } from 'lucide-react';

const ContractorContactPage = () => {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-6" dir="rtl">
      {/* Header */}
      <div className="bg-gradient-to-l from-blue-50 to-indigo-50 rounded-xl p-4 sm:p-6 border border-blue-100">
        <div className="flex items-center gap-3 mb-3">
          <div className="bg-blue-600 p-3 rounded-xl">
            <Phone className="h-6 w-6 sm:h-8 sm:w-8 text-white" />
          </div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">יצירת קשר עם KeyFlow</h1>
            <p className="text-gray-600 mt-1 text-sm sm:text-base">צור קשר עם צוות התמיכה שלנו לקבלת עזרה ותמיכה</p>
          </div>
        </div>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
        <Card className="hover:shadow-lg transition-shadow">
          <CardHeader>
            <CardTitle className="flex items-center gap-3">
              <Mail className="h-6 w-6 text-blue-600" />
              דואר אלקטרוני
            </CardTitle>
            <CardDescription>שלח לנו הודעה ונחזור אליך בהקדם</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="bg-blue-50 p-4 rounded-lg">
              <p className="font-medium text-blue-900">support@keyflow.co.il</p>
              <p className="text-sm text-blue-700 mt-1">תמיכה טכנית ושאלות כלליות</p>
            </div>
          </CardContent>
        </Card>

        <Card className="hover:shadow-lg transition-shadow">
          <CardHeader>
            <CardTitle className="flex items-center gap-3">
              <Phone className="h-6 w-6 text-green-600" />
              טלפון
            </CardTitle>
            <CardDescription>התקשר אלינו לקבלת תמיכה מיידית</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="bg-green-50 p-4 rounded-lg">
              <p className="font-medium text-green-900">03-1234567</p>
              <p className="text-sm text-green-700 mt-1">קו התמיכה הטכנית</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Support Hours */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Clock className="h-5 w-5" />
            שעות פעילות
          </CardTitle>
          <CardDescription>זמני הפעילות של צוות התמיכה שלנו</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            <h4 className="font-semibold text-gray-900 text-base sm:text-lg">תמיכה טכנית</h4>
            <div className="space-y-2">
              <div className="flex flex-col sm:flex-row sm:justify-between">
                <span className="text-gray-600 text-sm sm:text-base">ימים א׳-ה׳</span>
                <span className="font-medium text-sm sm:text-base">09:00 - 18:00</span>
              </div>
              <div className="flex flex-col sm:flex-row sm:justify-between">
                <span className="text-gray-600 text-sm sm:text-base">יום ו׳</span>
                <span className="font-medium text-sm sm:text-base">09:00 - 13:00</span>
              </div>
              <div className="flex flex-col sm:flex-row sm:justify-between">
                <span className="text-gray-600 text-sm sm:text-base">שבת</span>
                <span className="text-red-600 text-sm sm:text-base">סגור</span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default ContractorContactPage;
