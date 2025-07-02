
import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { Card, CardContent } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Wrench } from 'lucide-react';
import { useAuthForm } from '@/hooks/useAuthForm';
import { ContractorLoginForm } from '@/components/forms/ContractorLoginForm';
import { ContractorSignupForm } from '@/components/forms/ContractorSignupForm';

const ContractorLogin = () => {
  const { user, profile, loading, authChecked } = useAuth();
  const navigate = useNavigate();
  const [isLogin, setIsLogin] = useState(true);
  const { error, isSubmitting, handleLogin, handleSignup, clearError } = useAuthForm();

  // Check if user is already logged in and redirect
  useEffect(() => {
    console.log('🔍 ContractorLogin - Auth state check:', {
      authChecked,
      loading,
      hasUser: !!user,
      hasProfile: !!profile,
      profileRole: profile?.role
    });

    // Only redirect if auth is fully checked and we have a user
    if (authChecked && !loading && user && profile) {
      console.log('👤 ContractorLogin - User already authenticated, redirecting...');
      
      // Redirect based on role
      if (profile.role === 'contractor') {
        console.log('🏢 ContractorLogin - Redirecting to contractor dashboard');
        navigate('/contractor', { replace: true });
      } else if (profile.role === 'tenant') {
        console.log('🏠 ContractorLogin - Redirecting to tenant dashboard');
        navigate('/tenant', { replace: true });
      } else if (profile.role === 'admin') {
        console.log('👑 ContractorLogin - Redirecting to admin dashboard');
        navigate('/admin', { replace: true });
      }
    }
  }, [authChecked, loading, user, profile, navigate]);

  const onLoginSubmit = async (data: { email: string; password: string }) => {
    await handleLogin(data, 'contractor'); // Validate contractor role
  };

  const onSignupSubmit = async (data: {
    email: string;
    password: string;
    fullName: string;
    phone?: string;
    role: 'contractor';
  }) => {
    await handleSignup(data);
  };

  const handleTabChange = (value: string) => {
    setIsLogin(value === 'login');
    clearError();
  };

  // Show loading while checking auth
  if (!authChecked || loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center p-4" dir="rtl">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">בודק מצב התחברות...</p>
        </div>
      </div>
    );
  }

  // If we got here, user is not authenticated, show login form
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center p-4" dir="rtl">
      <div className="w-full max-w-md">
        {/* Header with branding */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center mb-6">
            <div className="bg-blue-500 p-4 rounded-2xl shadow-lg">
              <Wrench className="h-10 w-10 text-white" />
            </div>
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">כניסה למערכת</h1>
          <p className="text-gray-600">קבלנים</p>
          <p className="text-sm text-gray-500 mt-1">
            התחבר לחשבון הקבלן שלך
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
                <ContractorLoginForm 
                  onSubmit={onLoginSubmit}
                  loading={loading || isSubmitting}
                  error={error}
                />
                
                <div className="mt-8 text-center space-y-3">
                  <Link
                    to="/auth"
                    className="text-sm text-green-600 hover:text-green-500 underline font-medium"
                  >
                    דייר? לחץ כאן להתחברות
                  </Link>
                </div>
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
