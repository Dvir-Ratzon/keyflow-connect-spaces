
import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { AlertTriangle } from 'lucide-react';

interface ErrorBoundaryState {
  hasError: boolean;
  error?: Error;
}

interface ErrorBoundaryProps {
  children: React.ReactNode;
  fallback?: React.ReactNode;
}

export class ErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    console.error('🔥 ErrorBoundary - Caught error:', error);
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error('🔥 ErrorBoundary - Error details:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      if (this.props.fallback) {
        return this.props.fallback;
      }

      return (
        <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center p-4" dir="rtl">
          <div className="w-full max-w-md">
            <div className="text-center mb-8">
              <div className="flex items-center justify-center mb-6">
                <div className="bg-red-500 p-4 rounded-2xl shadow-lg">
                  <AlertTriangle className="h-10 w-10 text-white" />
                </div>
              </div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">שגיאה טכנית</h1>
              <p className="text-gray-600">אירעה שגיאה בלתי צפויה</p>
            </div>

            <Card className="shadow-xl border-0 bg-white">
              <CardContent className="p-8 text-center">
                <p className="text-gray-700 mb-4">
                  משהו השתבש. אנא נסה לרענן את הדף או לחזור למסך הראשי.
                </p>
                
                <div className="space-y-3">
                  <Button
                    onClick={() => window.location.reload()}
                    className="w-full"
                  >
                    רענן דף
                  </Button>
                  
                  <Button
                    onClick={() => window.location.href = '/auth'}
                    variant="outline"
                    className="w-full"
                  >
                    חזור למסך הראשי
                  </Button>
                </div>

                {process.env.NODE_ENV === 'development' && this.state.error && (
                  <details className="mt-4 text-xs text-left">
                    <summary>פרטי השגיאה (מצב פיתוח)</summary>
                    <pre className="mt-2 p-2 bg-gray-100 rounded text-red-600 overflow-auto">
                      {this.state.error.stack}
                    </pre>
                  </details>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
