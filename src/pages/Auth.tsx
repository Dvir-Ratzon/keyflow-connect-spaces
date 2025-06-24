
import { useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { Card, CardContent } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { User } from 'lucide-react';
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
  };  // TEST FUNCTION - to simulate password reset URL
  const simulatePasswordResetFlow = () => {
    // Set the localStorage flags for testing
    localStorage.setItem('keyflow_password_recovery', 'true');
    localStorage.setItem('keyflow_demo_mode', 'true'); // For testing without real tokens

    console.log('🧪 Simulating password reset flow in demo mode');
    window.location.href = `${window.location.origin}/reset-password#test_mode=true&type=recovery`;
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
            </Tabs>          </CardContent>
        </Card>

        {/* TEST BUTTON - Remove in production */}
        <div className="mt-4 text-center">
          <button
            onClick={simulatePasswordResetFlow}
            className="text-xs bg-red-500 text-white px-3 py-1 rounded hover:bg-red-600"
          >
            🧪 Test Password Reset Flow
          </button>
        </div>
      </div>
    </div>
  );
};

export default Auth;
