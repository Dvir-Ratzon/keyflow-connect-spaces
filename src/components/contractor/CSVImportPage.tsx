
import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Upload, Download, FileText, Users, Info } from 'lucide-react';
import CSVUploadModal from '@/components/dialogs/CSVUploadModal';
import ImportPreview from '@/components/dialogs/ImportPreview';

const CSVImportPage = () => {
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);

  const downloadTemplate = () => {
    const csvContent = 'email,full_name,phone,unit_number\nexample@email.com,John Doe,0501234567,A1\n';
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'tenants_template.csv';
    a.click();
    window.URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6" dir="rtl">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">ייבוא דיירים מ-CSV</h1>
          <p className="text-gray-600 mt-2">ייבא דיירים חדשים לפרויקטים שלך מקובץ CSV</p>
        </div>
        <Button onClick={() => setIsUploadModalOpen(true)} className="gap-2">
          <Upload className="h-4 w-4" />
          העלה CSV
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="h-5 w-5" />
              תבנית CSV
            </CardTitle>
            <CardDescription>
              הורד תבנית CSV עם הפורמט הנדרש
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="text-sm text-gray-600">
                <p className="font-medium mb-2">שדות נדרשים:</p>
                <ul className="list-disc list-inside space-y-1">
                  <li>email - כתובת אימייל</li>
                  <li>full_name - שם מלא</li>
                </ul>
              </div>
              <div className="text-sm text-gray-600">
                <p className="font-medium mb-2">שדות אופציונליים:</p>
                <ul className="list-disc list-inside space-y-1">
                  <li>phone - מספר טלפון</li>
                  <li>unit_number - מספר יחידה</li>
                </ul>
              </div>
              <Button onClick={downloadTemplate} variant="outline" className="w-full gap-2">
                <Download className="h-4 w-4" />
                הורד תבנית
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="h-5 w-5" />
              תהליך הייבוא
            </CardTitle>
            <CardDescription>
              כיצד עובד תהליך ייבוא הדיירים
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3 text-sm">
              <div className="flex items-start gap-2">
                <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded text-xs font-medium">1</span>
                <span>העלה קובץ CSV עם פרטי הדיירים</span>
              </div>
              <div className="flex items-start gap-2">
                <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded text-xs font-medium">2</span>
                <span>בחר את הפרויקט שאליו יתווספו הדיירים</span>
              </div>
              <div className="flex items-start gap-2">
                <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded text-xs font-medium">3</span>
                <span>בדוק את התצוגה המקדימה ותפעיל את הייבוא</span>
              </div>
              <div className="flex items-start gap-2">
                <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded text-xs font-medium">4</span>
                <span>הדיירים יקבלו הזמנה להירשם למערכת</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Info className="h-5 w-5" />
              הנחיות חשובות
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Alert className="text-right">
              <Info className="h-4 w-4" />
              <AlertDescription>
                <ul className="space-y-2 text-sm">
                  <li>• ודא שכל כתובת אימייל היא תקנית וייחודית</li>
                  <li>• קובץ CSV חייב להיות בקידוד UTF-8</li>
                  <li>• דיירים קיימים לא יתווספו שוב</li>
                  <li>• לאחר הייבוא, הדיירים יצטרכו להירשם למערכת</li>
                </ul>
              </AlertDescription>
            </Alert>
          </CardContent>
        </Card>
      </div>

      <ImportPreview />

      <CSVUploadModal 
        isOpen={isUploadModalOpen} 
        onClose={() => setIsUploadModalOpen(false)}
      />
    </div>
  );
};

export default CSVImportPage;
