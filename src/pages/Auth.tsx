
import { useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { Card, CardContent } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { User } from 'lucide-react';
import { useAuthForm } from '@/hooks/useAuthForm';
import { LoginForm } from '@/components/forms/LoginForm';
import { SignupForm } from '@/components/forms/SignupForm';
import { SupabaseConfigChecker } from '@/components/SupabaseConfigChecker';

const Auth = () => {
  const { loading } = useAuth();
  const [isLogin, setIsLogin] = useState(true);
  const [showChecker, setShowChecker] = useState(false);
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
    if (value === 'checker') {
      setShowChecker(true);
      return;
    }
    setShowChecker(false);
    setIsLogin(value === 'login');
    clearError();
  };

  if (showChecker) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center p-4" dir="rtl">
        <div className="w-full max-w-4xl">
          <div className="text-center mb-8">
            <button
              onClick={() => setShowChecker(false)}
              className="text-green-600 hover:text-green-500 underline font-medium"
            >
              ← חזור לדף ההתחברות
            </button>
          </div>
          <SupabaseConfigChecker />
        </div>
      </div>
    );
  }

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
          <button
            onClick={() => setShowChecker(true)}
            className="text-xs text-blue-600 hover:text-blue-500 underline mt-2"
          >
            בדוק תצורת Supabase
          </button>
        </div>
        
        <Card className="shadow-xl border-0 bg-white">
          <CardContent className="p-8">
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
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Auth;
