import React from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { AlertCircle, RefreshCw, ArrowLeft } from 'lucide-react';

interface ResetPasswordErrorProps {
  error: string;
  onRequestNewLink: () => void;
  onNavigateToAuth: () => void;
}

export const ResetPasswordError = ({ error, onRequestNewLink, onNavigateToAuth }: ResetPasswordErrorProps) => {
  // Check if this is an empty URL error
  const isEmptyUrlError = error.includes('ריק') || error.includes('לא נמצא');
  
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-red-100">
            <AlertCircle className="h-6 w-6 text-red-600" />
          </div>
          <CardTitle className="text-xl font-semibold text-gray-900">
            {isEmptyUrlError ? 'קישור לא תקין' : 'שגיאה באיפוס סיסמה'}
          </CardTitle>
          <CardDescription className="text-gray-600">
            {isEmptyUrlError 
              ? 'הקישור לאיפוס הסיסמה לא מכיל את המידע הנדרש'
              : 'לא ניתן היה לאמת את קישור איפוס הסיסמה'
            }
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="rounded-lg bg-red-50 p-4">
            <p className="text-sm text-red-700">{error}</p>
          </div>
          
          {isEmptyUrlError && (
            <div className="rounded-lg bg-yellow-50 p-4">
              <h4 className="font-medium text-yellow-800 mb-2">מה יכול להיות הבעיה?</h4>
              <ul className="text-sm text-yellow-700 space-y-1">
                <li>• הקישור נחתך או לא הועתק במלואו</li>
                <li>• הקישור פג תוקף (תוקף 60 דקות)</li>
                <li>• הקישור כבר שימש בעבר</li>
                <li>• בעיה בהגדרות המייל</li>
              </ul>
              
              {/* Debug info for development */}
              {process.env.NODE_ENV === 'development' && (
                <div className="mt-3 p-2 bg-gray-100 rounded text-xs">
                  <p className="font-medium text-gray-700 mb-1">Debug Info:</p>
                  <p className="text-gray-600 break-all">URL: {window.location.href}</p>
                  <p className="text-gray-600">Hash: {window.location.hash || '(empty)'}</p>
                  <p className="text-gray-600">Search: {window.location.search || '(empty)'}</p>
                </div>
              )}
            </div>
          )}
          
          <div className="space-y-3">
            <Button 
              onClick={onRequestNewLink} 
              className="w-full"
              variant="default"
            >
              <RefreshCw className="ml-2 h-4 w-4" />
              בקש קישור חדש
            </Button>
            
            <Button 
              onClick={onNavigateToAuth} 
              className="w-full"
              variant="outline"
            >
              <ArrowLeft className="ml-2 h-4 w-4" />
              חזור להתחברות
            </Button>
          </div>
          
          <div className="text-xs text-gray-500 text-center">
            <p>אם הבעיה נמשכת, נסה:</p>
            <ul className="mt-1 space-y-1">
              <li>• לבדוק שהקישור לא נחתך</li>
              <li>• לנסות את הקישור בדפדפן אחר</li>
              <li>• לפנות לתמיכה אם הבעיה נמשכת</li>
            </ul>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
