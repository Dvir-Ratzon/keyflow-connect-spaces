
import { useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { CheckCircle, XCircle, AlertCircle } from 'lucide-react';

interface CheckResult {
  name: string;
  status: 'success' | 'error' | 'warning';
  message: string;
}

export const SupabaseConfigChecker = () => {
  const [results, setResults] = useState<CheckResult[]>([]);
  const [loading, setLoading] = useState(false);

  const runChecks = async () => {
    setLoading(true);
    const checkResults: CheckResult[] = [];

    // 1. Check Supabase connection
    try {
      const { data, error } = await supabase.auth.getSession();
      if (error) {
        checkResults.push({
          name: 'חיבור Supabase',
          status: 'error',
          message: `שגיאה בחיבור: ${error.message}`
        });
      } else {
        checkResults.push({
          name: 'חיבור Supabase',
          status: 'success',
          message: 'החיבור תקין'
        });
      }
    } catch (err) {
      checkResults.push({
        name: 'חיבור Supabase',
        status: 'error',
        message: 'שגיאה בחיבור לSupabase'
      });
    }

    // 2. Check tables exist
    try {
      const { data: profiles, error: profilesError } = await supabase
        .from('profiles')
        .select('id')
        .limit(1);
      
      if (profilesError) {
        checkResults.push({
          name: 'טבלת profiles',
          status: 'error',
          message: `שגיאה: ${profilesError.message}`
        });
      } else {
        checkResults.push({
          name: 'טבלת profiles',
          status: 'success',
          message: 'הטבלה קיימת ונגישה'
        });
      }
    } catch (err) {
      checkResults.push({
        name: 'טבלת profiles',
        status: 'error',
        message: 'לא ניתן לגשת לטבלה'
      });
    }

    // 3. Check projects table
    try {
      const { data: projects, error: projectsError } = await supabase
        .from('projects')
        .select('id')
        .limit(1);
      
      if (projectsError) {
        checkResults.push({
          name: 'טבלת projects',
          status: 'error',
          message: `שגיאה: ${projectsError.message}`
        });
      } else {
        checkResults.push({
          name: 'טבלת projects',
          status: 'success',
          message: 'הטבלה קיימת ונגישה'
        });
      }
    } catch (err) {
      checkResults.push({
        name: 'טבלת projects',
        status: 'error',
        message: 'לא ניתן לגשת לטבלה'
      });
    }

    // 4. Check service_requests table
    try {
      const { data: serviceRequests, error: serviceRequestsError } = await supabase
        .from('service_requests')
        .select('id')
        .limit(1);
      
      if (serviceRequestsError) {
        checkResults.push({
          name: 'טבלת service_requests',
          status: 'error',
          message: `שגיאה: ${serviceRequestsError.message}`
        });
      } else {
        checkResults.push({
          name: 'טבלת service_requests',
          status: 'success',
          message: 'הטבלה קיימת ונגישה'
        });
      }
    } catch (err) {
      checkResults.push({
        name: 'טבלת service_requests',
        status: 'error',
        message: 'לא ניתן לגשת לטבלה'
      });
    }

    // 5. Test password reset functionality
    try {
      // Test with a dummy email to see if the function works
      const testEmail = 'test@example.com';
      const { error } = await supabase.auth.resetPasswordForEmail(testEmail, {
        redirectTo: `${window.location.origin}/reset-password`
      });
      
      // Even if email doesn't exist, if there's no error it means the function works
      if (!error) {
        checkResults.push({
          name: 'פונקציית איפוס סיסמה',
          status: 'success',
          message: 'הפונקציה פועלת תקין'
        });
      } else if (error.message.includes('rate limit')) {
        checkResults.push({
          name: 'פונקציית איפוס סיסמה',
          status: 'warning',
          message: 'הגבלת קצב - נסה שוב מאוחר יותר'
        });
      } else {
        checkResults.push({
          name: 'פונקציית איפוס סיסמה',
          status: 'error',
          message: `שגיאה: ${error.message}`
        });
      }
    } catch (err) {
      checkResults.push({
        name: 'פונקציית איפוס סיסמה',
        status: 'error',
        message: 'שגיאה בבדיקת הפונקציה'
      });
    }

    // 6. Check URL configuration
    const currentUrl = window.location.origin;
    checkResults.push({
      name: 'כתובת האתר הנוכחית',
      status: 'success',
      message: `${currentUrl} - ודא שזו הכתובת המוגדרת בSupabase`
    });

    setResults(checkResults);
    setLoading(false);
  };

  const getIcon = (status: CheckResult['status']) => {
    switch (status) {
      case 'success':
        return <CheckCircle className="h-5 w-5 text-green-500" />;
      case 'error':
        return <XCircle className="h-5 w-5 text-red-500" />;
      case 'warning':
        return <AlertCircle className="h-5 w-5 text-yellow-500" />;
    }
  };

  return (
    <Card className="w-full max-w-2xl mx-auto">
      <CardHeader>
        <CardTitle className="text-right">בדיקת תצורת Supabase</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4" dir="rtl">
        <Button 
          onClick={runChecks} 
          disabled={loading}
          className="w-full"
        >
          {loading ? 'בודק...' : 'הפעל בדיקה'}
        </Button>

        {results.length > 0 && (
          <div className="space-y-3">
            {results.map((result, index) => (
              <Alert key={index} variant={result.status === 'error' ? 'destructive' : 'default'}>
                <div className="flex items-center gap-2">
                  {getIcon(result.status)}
                  <div>
                    <h4 className="font-medium">{result.name}</h4>
                    <AlertDescription>{result.message}</AlertDescription>
                  </div>
                </div>
              </Alert>
            ))}
          </div>
        )}

        <div className="bg-gray-50 p-4 rounded-lg">
          <h3 className="font-medium mb-2">הוראות לתיקון בSupabase:</h3>
          <ul className="text-sm space-y-1 list-disc list-inside">
            <li>עבור לAuthentication → URL Configuration</li>
            <li>ודא ש-Site URL מוגדר ל: {window.location.origin}</li>
            <li>הוסף ל-Redirect URLs: {window.location.origin}/reset-password</li>
            <li>בדוק שEmail Templates מוגדרים נכון</li>
            <li>ודא שSMTP מוגדר או שמשתמש ב-Supabase SMTP</li>
          </ul>
        </div>
      </CardContent>
    </Card>
  );
};
