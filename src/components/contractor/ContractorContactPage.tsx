
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Mail, Phone, Clock } from 'lucide-react';

const ContractorContactPage = () => {
  const handleEmailClick = () => {
    window.location.href = 'mailto:support@keyflow.co.il';
  };

  const handlePhoneClick = () => {
    window.location.href = 'tel:+972-3-1234567';
  };

  return (
    <div className="space-y-6" dir="rtl">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">יצירת קשר עם KeyFlow</h1>
        <p className="text-gray-600 mt-2">צור קשר עם צוות התמיכה שלנו לקבלת עזרה ותמיכה</p>
      </div>

      {/* Contact Methods */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="hover:shadow-lg transition-shadow">
          <CardHeader>
            <CardTitle className="flex items-center gap-3">
              <Mail className="h-6 w-6 text-blue-600" />
              דואר אלקטרוני
            </CardTitle>
            <CardDescription>שלח לנו הודעה ונחזור אליך בהקדם</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="bg-blue-50 p-4 rounded-lg">
                <p className="font-medium text-blue-900">support@keyflow.co.il</p>
                <p className="text-sm text-blue-700 mt-1">תמיכה טכנית ושאלות כלליות</p>
              </div>
              <Button onClick={handleEmailClick} className="w-full">
                <Mail className="ml-2 h-4 w-4" />
                שלח אימייל
              </Button>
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
            <div className="space-y-4">
              <div className="bg-green-50 p-4 rounded-lg">
                <p className="font-medium text-green-900">03-1234567</p>
                <p className="text-sm text-green-700 mt-1">קו התמיכה הטכנית</p>
              </div>
              <Button onClick={handlePhoneClick} className="w-full bg-green-600 hover:bg-green-700">
                <Phone className="ml-2 h-4 w-4" />
                התקשר עכשיו
              </Button>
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
            <h4 className="font-semibold text-gray-900">תמיכה טכנית</h4>
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-gray-600">ימים א׳-ה׳</span>
                <span className="font-medium">09:00 - 18:00</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">יום ו׳</span>
                <span className="font-medium">09:00 - 13:00</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">שבת</span>
                <span className="text-red-600">סגור</span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default ContractorContactPage;
