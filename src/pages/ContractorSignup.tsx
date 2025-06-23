
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { Card, CardContent } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Wrench } from 'lucide-react';
import { useAuthForm } from '@/hooks/useAuthForm';
import { ContractorSignupForm } from '@/components/forms/ContractorSignupForm';
import { ContractorLoginForm } from '@/components/forms/ContractorLoginForm';

const ContractorSignup = () => {
  const { loading } = useAuth();
  const [isLogin, setIsLogin] = useState(false);
  const { error, isSubmitting, handleLogin, handleSignup, clearError } = useAuthForm();

  const onSignupSubmit = async (data: {
    email: string;
    password: string;
    fullName: string;
    phone?: string;
    role: 'contractor';
  }) => {
    await handleSignup(data);
  };

  const onLoginSubmit = async (data: { email: string; password: string }) => {
    await handleLogin(data);
  };

  const handleTabChange = (value: string) => {
    setIsLogin(value === 'login');
    clearError();
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center p-4" dir="rtl">
      <div className="w-full max-w-md">
        {/* Header with logo and title */}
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

              <TabsContent value="signup">
                <ContractorSignupForm 
                  onSubmit={onSignupSubmit}
                  loading={loading || isSubmitting}
                  error={error}
                />
                
                <div className="mt-8 text-center space-y-3">
                  <p className="text-sm text-gray-600">
                    כבר יש לך חשבון? 
                    <button 
                      onClick={() => setIsLogin(true)}
                      className="text-blue-600 hover:text-blue-500 underline mr-1 font-medium"
                    >
                      התחבר כאן
                    </button>
                  </p>
                  <p className="text-sm text-gray-600">
                    דייר? 
                    <Link 
                      to="/auth" 
                      className="text-green-600 hover:text-green-500 underline mr-1 font-medium"
                    >
                      לחץ כאן להרשמה
                    </Link>
                  </p>
                </div>
              </TabsContent>

              <TabsContent value="login">
                <ContractorLoginForm 
                  onSubmit={onLoginSubmit}
                  loading={loading || isSubmitting}
                  error={error}
                />
                
                <div className="mt-8 text-center space-y-3">
                  <p className="text-sm text-gray-600">
                    עדיין אין לך חשבון? 
                    <button 
                      onClick={() => setIsLogin(false)}
                      className="text-blue-600 hover:text-blue-500 underline mr-1 font-medium"
                    >
                      הירשם כאן
                    </button>
                  </p>
                  <p className="text-sm text-gray-600">
                    דייר? 
                    <Link 
                      to="/auth" 
                      className="text-green-600 hover:text-green-500 underline mr-1 font-medium"
                    >
                      לחץ כאן להתחברות
                    </Link>
                  </p>
                </div>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default ContractorSignup;
