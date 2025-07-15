
import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { Card, CardContent } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useAuthForm } from '@/hooks/useAuthForm';
import { ContractorLoginForm } from '@/components/forms/ContractorLoginForm';
import { ContractorSignupForm } from '@/components/forms/ContractorSignupForm';
import { Logo } from '@/components/ui/Logo';
import { uiLogger } from '@/utils/logger';

const ContractorLogin = () => {
  const { loading } = useAuth();
  const [isLogin, setIsLogin] = useState(true);
  const { error, isSubmitting, handleLogin, handleSignup, clearError } = useAuthForm();

  // Scroll to top and control page scrolling
  useEffect(() => {
    uiLogger.debug('ContractorLogin mounted, managing scroll behavior', { isLogin });
    
    // Always scroll to top when component mounts
    window.scrollTo(0, 0);
    
    // Control body overflow based on current tab
    if (isLogin) {
      // Disable scrolling for login tab
      document.body.style.overflow = 'hidden';
    } else {
      // Enable scrolling for signup tab
      document.body.style.overflow = 'auto';
    }

    // Cleanup function to restore scrolling when component unmounts
    return () => {
      uiLogger.debug('ContractorLogin unmounting, restoring scroll');
      document.body.style.overflow = 'auto';
    };
  }, [isLogin]); // Re-run when tab changes

  const onLoginSubmit = async (data: { email: string; password: string }) => {
    uiLogger.info('Contractor login form submitted', { email: data.email });
    await handleLogin(data, 'contractor'); // Validate contractor role
  };

  const onSignupSubmit = async (data: {
    email: string;
    password: string;
    fullName: string;
    phone?: string;
    role: 'contractor';
  }) => {
    uiLogger.info('Contractor signup form submitted', { email: data.email, fullName: data.fullName });
    await handleSignup(data);
  };

  const handleTabChange = (value: string) => {
    const newIsLogin = value === 'login';
    uiLogger.debug('Tab changed', { from: isLogin ? 'login' : 'signup', to: newIsLogin ? 'login' : 'signup' });
    setIsLogin(newIsLogin);
    clearError();
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex justify-start pt-8 p-4" dir="rtl">
      <div className="w-full max-w-md mx-auto">
        {/* Header with branding */}
        <div className="text-center mb-2">
          <Logo size="lg" className="mb-1" />
          <h1 className="text-3xl font-bold text-gray-900 mb-2">כניסה למערכת - קבלנים</h1>
        </div>
        <Card className="shadow-xl border-0 bg-white">
          <CardContent className="p-8 min-h-[440px]">
            <Tabs value={isLogin ? 'login' : 'signup'} onValueChange={handleTabChange}>
              <TabsList className="grid w-full grid-cols-2 mb-8 bg-gray-100 p-1 rounded-lg h-auto">
                <TabsTrigger 
                  value="signup"
                  className="rounded-lg data-[state=active]:bg-white data-[state=active]:shadow-sm text-sm sm:text-base py-2 px-2 sm:px-3"
                >
                  הרשמה
                </TabsTrigger>
                <TabsTrigger 
                  value="login" 
                  className="rounded-lg data-[state=active]:bg-white data-[state=active]:shadow-sm text-sm sm:text-base py-2 px-2 sm:px-3"
                >
                  התחברות
                </TabsTrigger>
              </TabsList>

              <TabsContent value="login">
                <ContractorLoginForm 
                  onSubmit={onLoginSubmit}
                  loading={loading || isSubmitting}
                  error={error}
                />
              </TabsContent>

              <TabsContent value="signup">
                <ContractorSignupForm 
                  onSubmit={onSignupSubmit}
                  loading={loading || isSubmitting}
                  error={error}
                />
                <div className="mt-8 text-center space-y-3">
                  <Link
                    to="/auth"
                    className="text-sm text-green-600 hover:text-green-500 underline font-medium"
                  >
                    דייר? לחץ כאן להרשמה
                  </Link>
                </div>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default ContractorLogin;
