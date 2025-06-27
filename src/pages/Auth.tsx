
import { useState, useEffect } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { Card, CardContent } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { User } from 'lucide-react';
import { useAuthForm } from '@/hooks/useAuthForm';
import { LoginForm } from '@/components/forms/LoginForm';
import { SignupForm } from '@/components/forms/SignupForm';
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
      return result; // Return the result to match the expected type
    } catch (err) {
      console.error('❌ Auth page - Signup error:', err);
      throw err; // Re-throw to maintain error handling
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
            
            {/* Debug information in development */}
            {process.env.NODE_ENV === 'development' && (
              <div className="mt-4 p-2 bg-gray-100 rounded text-xs text-gray-600">
                <div>Auth State: {loading ? 'Loading' : 'Ready'}</div>
                <div>User: {user ? 'Logged in' : 'Not logged in'}</div>
                <div>Profile: {profile ? `${profile.role} - ${profile.full_name}` : 'Not loaded'}</div>
              </div>
            )}
          </CardContent>
        </Card>

        <div className="text-center mt-6">
          <Link
            to="/login-contractor"
            className="text-sm text-blue-600 hover:text-blue-500 underline font-medium"
          >
            קבלן? התחבר כאן
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Auth;
