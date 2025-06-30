import { useState, useEffect } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { Card, CardContent } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { User } from 'lucide-react';
import { useAuthForm } from '@/hooks/useAuthForm';
import { LoginForm } from '@/components/forms/LoginForm';
import { SignupForm } from '@/components/forms/SignupForm';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';

const Auth = () => {
  const { loading, user, profile } = useAuth();
  const [isLogin, setIsLogin] = useState(true);
  const { error, isSubmitting, handleLogin, handleSignup, clearError } = useAuthForm();

  // Debug logging for auth state
  useEffect(() => {
    console.log('🔍 Auth page - Current auth state:', {
      loading,
      hasUser: !!user,
      hasProfile: !!profile,
      userRole: profile?.role
    });
  }, [loading, user, profile]);

  const onLoginSubmit = async (data: { email: string; password: string }) => {
    console.log('🎯 Auth page - Login form submitted');
    try {
      await handleLogin(data, 'tenant'); // Validate tenant role
      console.log('✅ Auth page - Login completed');
    } catch (err) {
      console.error('❌ Auth page - Login error:', err);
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
    console.log('🎯 Auth page - Signup form submitted');
    try {
      const result = await handleSignup(data);
      if (result?.switchToLogin) {
        console.log('🔄 Auth page - Switching to login tab');
        setIsLogin(true);
      }
      return result;
    } catch (err) {
      console.error('❌ Auth page - Signup error:', err);
      throw err;
    }
  };
  
  const handleTabChange = (value: string) => {
    console.log('🔄 Auth page - Tab changed to:', value);
    setIsLogin(value === 'login');
    clearError();
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center p-4" dir="rtl">
      <div className="w-full max-w-md">
        {/* Header with logo and title */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center mb-6">
            <div className="bg-green-500 p-4 rounded-2xl shadow-lg">
              <User className="h-10 w-10 text-white" />
            </div>
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">כניסה למערכת</h1>
          <p className="text-gray-600">דיירים</p>
          <p className="text-sm text-gray-500 mt-1">
            התחבר לחשבון הדייר שלך
          </p>
        </div>

        <Card className="shadow-xl border-0 bg-white">
          <CardContent className="p-8 min-h-[440px]">
            <Tabs value={isLogin ? 'login' : 'signup'} onValueChange={handleTabChange}>
              <TabsList className="grid w-full grid-cols-2 mb-8 bg-gray-100 p-1 rounded-lg">
                <TabsTrigger 
                  value="signup"
                  className="rounded-lg data-[state=active]:bg-white data-[state=active]:shadow-sm"
                >
                  הרשמה
                </TabsTrigger>
                <TabsTrigger 
                  value="login" 
                  className="rounded-lg data-[state=active]:bg-white data-[state=active]:shadow-sm"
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

            <div className="text-center space-y-2 mt-4">
              <Link
                to="/login-contractor"
                className="text-sm text-blue-600 hover:text-blue-500 underline font-medium block"
              >
                קבלן? התחבר כאן
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Auth;
