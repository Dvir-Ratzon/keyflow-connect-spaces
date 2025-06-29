
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Mail, Phone, Clock, MessageCircle, Globe, MapPin } from 'lucide-react';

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
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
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
            <div className="space-y-3">
              <h4 className="font-semibold text-gray-900">תמיכה דחופה</h4>
              <div className="bg-orange-50 p-3 rounded-lg">
                <p className="text-sm text-orange-800">
                  <strong>תמיכה דחופה:</strong> זמינה 24/7 לבעיות קריטיות
                </p>
                <p className="text-xs text-orange-600 mt-1">
                  יחויב תשלום נוסף עבור תמיכה מחוץ לשעות הרגילות
                </p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Additional Resources */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Globe className="h-5 w-5" />
            משאבים נוספים
          </CardTitle>
          <CardDescription>מקורות מידע נוספים לעזרה עצמית</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-gray-50 p-4 rounded-lg text-center">
              <MessageCircle className="h-8 w-8 mx-auto mb-2 text-blue-600" />
              <h4 className="font-medium mb-1">מרכז עזרה</h4>
              <p className="text-sm text-gray-600 mb-3">מאמרים ומדריכים מפורטים</p>
              <Button variant="outline" size="sm" className="w-full">
                עבור למרכז העזרה
              </Button>
            </div>
            <div className="bg-gray-50 p-4 rounded-lg text-center">
              <Globe className="h-8 w-8 mx-auto mb-2 text-green-600" />
              <h4 className="font-medium mb-1">אתר KeyFlow</h4>
              <p className="text-sm text-gray-600 mb-3">מידע כללי על המערכת</p>
              <Button variant="outline" size="sm" className="w-full">
                בקר באתר
              </Button>
            </div>
            <div className="bg-gray-50 p-4 rounded-lg text-center">
              <MapPin className="h-8 w-8 mx-auto mb-2 text-purple-600" />
              <h4 className="font-medium mb-1">כתובת המשרד</h4>
              <p className="text-sm text-gray-600 mb-3">רחוב הדקל 5, תל אביב</p>
              <Button variant="outline" size="sm" className="w-full">
                הצג מפה
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Quick Contact Form Teaser */}
      <Card>
        <CardHeader>
          <CardTitle>יצירת קשר מהירה</CardTitle>
          <CardDescription>בקרוב: טופס יצירת קשר מהיר ישירות מהמערכת</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="bg-blue-50 p-6 rounded-lg text-center">
            <MessageCircle className="h-12 w-12 mx-auto mb-4 text-blue-600" />
            <h4 className="font-semibold text-blue-900 mb-2">טופס יצירת קשר מהיר</h4>
            <p className="text-sm text-blue-700 mb-4">
              בקרוב תוכל לשלוח הודעות ישירות מהמערכת ללא צורך לפתוח תוכנת אימייל
            </p>
            <Button disabled className="bg-blue-600">
              בקרוב זמין
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default ContractorContactPage;
