
import { useState } from "react";
import { syncProjectCodes } from "@/utils/syncProjectCodes";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from "sonner";
import Layout from "@/components/Layout";
import { RefreshCw, CheckCircle, AlertTriangle } from "lucide-react";

export function SyncCodesPage() {
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<any>(null);
  
  const handleSync = async () => {
    setIsLoading(true);
    setResult(null);
    
    try {
      const syncResult = await syncProjectCodes();
      setResult(syncResult);
      
      if (syncResult.success) {
        toast.success(syncResult.message);
      } else {
        toast.error("שגיאה בסנכרון קודי גישה");
      }
    } catch (error) {
      console.error("Sync error:", error);
      toast.error("שגיאה בסנכרון קודי גישה");
      setResult({ success: false, error: error.message });
    } finally {
      setIsLoading(false);
    }
  };
  
  return (
    <Layout title="סנכרון קודי גישה">
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold">סנכרון קודי גישה</h1>
          <p className="text-muted-foreground mt-2">
            ניהול וסנכרון קודי גישה בין טבלאות המערכת
          </p>
        </div>
        
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <RefreshCw className="h-5 w-5" />
              סנכרון קודי גישה בין טבלאות
            </CardTitle>
            <CardDescription>
              פעולה זו תעתיק את קודי הגישה מטבלת projects לטבלת project_codes עבור פרויקטים שאין להם קוד פעיל.
              הפעולה בטוחה ולא תמחק או תשנה נתונים קיימים.
            </CardDescription>
          </CardHeader>
          
          <CardContent className="space-y-4">
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <h3 className="font-medium text-blue-900 mb-2">מה תעשה הפעולה:</h3>
              <ul className="text-sm text-blue-800 space-y-1">
                <li>• תבדוק את כל הפרויקטים בטבלת projects</li>
                <li>• תיצור רשומות חדשות בטבלת project_codes עבור פרויקטים שאין להם קוד פעיל</li>
                <li>• תדלג על פרויקטים שכבר יש להם קוד פעיל</li>
                <li>• תציג דוח מפורט על התוצאות</li>
              </ul>
            </div>
            
            <Button 
              onClick={handleSync} 
              disabled={isLoading}
              className="w-full sm:w-auto"
            >
              {isLoading ? (
                <>
                  <RefreshCw className="mr-2 h-4 w-4 animate-spin" />
                  מסנכרן...
                </>
              ) : (
                <>
                  <RefreshCw className="mr-2 h-4 w-4" />
                  התחל סנכרון
                </>
              )}
            </Button>
            
            {result && (
              <div className="mt-6">
                <div className={`p-4 rounded-lg border ${
                  result.success 
                    ? 'bg-green-50 border-green-200' 
                    : 'bg-red-50 border-red-200'
                }`}>
                  <div className="flex items-center gap-2 mb-2">
                    {result.success ? (
                      <CheckCircle className="h-5 w-5 text-green-600" />
                    ) : (
                      <AlertTriangle className="h-5 w-5 text-red-600" />
                    )}
                    <h3 className={`font-medium ${
                      result.success ? 'text-green-900' : 'text-red-900'
                    }`}>
                      {result.success ? 'הסנכרון הושלם בהצלחה' : 'שגיאה בסנכרון'}
                    </h3>
                  </div>
                  
                  <p className={`text-sm ${
                    result.success ? 'text-green-800' : 'text-red-800'
                  }`}>
                    {result.message}
                  </p>
                  
                  {result.details && (
                    <div className="mt-3 text-sm text-green-700">
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                        <div>סה"כ פרויקטים: {result.details.totalProjects}</div>
                        <div>נוצרו: {result.details.created}</div>
                        <div>דולגו: {result.details.skipped}</div>
                      </div>
                    </div>
                  )}
                </div>
                
                {!result.success && result.error && (
                  <details className="mt-4">
                    <summary className="cursor-pointer text-sm text-muted-foreground">
                      פרטי השגיאה
                    </summary>
                    <pre className="mt-2 p-3 bg-muted rounded text-xs overflow-auto">
                      {JSON.stringify(result.error, null, 2)}
                    </pre>
                  </details>
                )}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
}
