
import { useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { KeyRound } from 'lucide-react';
import { useAuthForm } from '@/hooks/useAuthForm';
import { LoginForm } from '@/components/forms/LoginForm';
import { SignupForm } from '@/components/forms/SignupForm';

const Auth = () => {
  const { loading } = useAuth();
  const [isLogin, setIsLogin] = useState(true);
  const { error, isSubmitting, handleLogin, handleSignup, clearError } = useAuthForm();

  const onLoginSubmit = async (data: { email: string; password: string }) => {
    await handleLogin(data);
  };

  const onSignupSubmit = async (data: {
    email: string;
    password: string;
    fullName: string;
    role: 'contractor' | 'tenant';
    projectCode?: string;
    unitNumber?: string;
  }) => {
    const result = await handleSignup(data);
    if (result?.switchToLogin) {
      setIsLogin(true);
    }
  };

  const handleTabChange = (value: string) => {
    setIsLogin(value === 'login');
    clearError();
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4" dir="rtl">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="flex items-center justify-center mb-4">
            <div className="bg-blue-600 p-3 rounded-lg">
              <KeyRound className="h-8 w-8 text-white" />
            </div>
          </div>
          <CardTitle className="text-2xl font-bold text-gray-900">KeyFlow</CardTitle>
          <CardDescription>
            מערכת ניהול נכסים לקבלנים ודיירים
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs value={isLogin ? 'login' : 'signup'} onValueChange={handleTabChange}>
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="login">התחברות</TabsTrigger>
              <TabsTrigger value="signup">הרשמה</TabsTrigger>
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
  );
};

export default Auth;
