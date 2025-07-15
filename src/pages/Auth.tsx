
import { useState, useEffect } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { Card, CardContent } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { User } from 'lucide-react';
import { useAuthForm } from '@/hooks/useAuthForm';
import { LoginForm } from '@/components/forms/LoginForm';
import { SignupForm } from '@/components/forms/SignupForm';
import { TenantLogo } from '@/components/ui/TenantLogo';
import { authLogger } from '@/utils/logger';

const Auth = () => {
  const { loading, user, profile } = useAuth();
  const [isLogin, setIsLogin] = useState(true);
  const { error, isSubmitting, handleLogin, handleSignup, clearError } = useAuthForm();

  // Scroll to top and control page scrolling
  useEffect(() => {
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
      document.body.style.overflow = 'auto';
    };
  }, [isLogin]); // Re-run when tab changes

  // Debug logging for auth state
  useEffect(() => {
    authLogger.debug('Auth page - Current auth state', {
      loading,
      hasUser: !!user,
      hasProfile: !!profile,
      userRole: profile?.role
    });
  }, [loading, user, profile]);

  const onLoginSubmit = async (data: { email: string; password: string }) => {
    authLogger.info('Auth page - Login form submitted');
    try {
      await handleLogin(data, 'tenant'); // Validate tenant role
      authLogger.info('Auth page - Login completed');
    } catch (err) {
      authLogger.error('Auth page - Login error', err);
    }
  };

  const onSignupSubmit = async (data: {
    email: string;
    password: string;
    fullName: string;
    role: 'contractor' | 'tenant';
    projectCode?: string;
    unitNumber?: string;
  }) => {
    authLogger.info('Auth page - Signup form submitted');
    try {
      const result = await handleSignup(data);
      if (result?.switchToLogin) {
        authLogger.info('Auth page - Switching to login tab');
        setIsLogin(true);
      }
      return result;
    } catch (err) {
      console.error('❌ Auth page - Signup error:', err);
      return { error: err };
    }
  };
  
  const handleTabChange = (value: string) => {
    authLogger.debug('Auth page - Tab changed to', { value });
    setIsLogin(value === 'login');
    clearError();
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex justify-start pt-8 p-4" dir="rtl">
      <div className="w-full max-w-md mx-auto">
        {/* Header with logo and title */}
        <div className="text-center mb-2">
          <TenantLogo size="lg" className="mb-1" />
          <h1 className="text-3xl font-bold text-gray-900 mb-2">כניסה למערכת - דיירים</h1>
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
                <LoginForm 
                  onSubmit={onLoginSubmit}
                  loading={loading || isSubmitting}
                  error={error}
                />
              </TabsContent>

              <TabsContent value="signup">
                <SignupForm 
                  onSubmit={onSignupSubmit}
                  loading={loading || isSubmitting}
                  error={error}
                />
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Auth;
