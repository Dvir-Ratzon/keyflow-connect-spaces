
import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { KeyRound } from 'lucide-react';
import { LoginForm } from '@/components/forms/LoginForm';
import { SignupForm } from '@/components/forms/SignupForm';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { useNavigate } from 'react-router-dom';

const Auth = () => {
  const [activeTab, setActiveTab] = useState('login');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleLogin = async (data: { email: string; password: string }) => {
    setLoading(true);
    setError('');
    
    try {
      const { error } = await supabase.auth.signInWithPassword({
        email: data.email,
        password: data.password,
      });

      if (error) {
        setError(error.message);
        toast.error('שגיאה בהתחברות');
      } else {
        toast.success('התחברת בהצלחה!');
        navigate('/');
      }
    } catch (err) {
      setError('שגיאה בלתי צפויה');
      toast.error('שגיאה בלתי צפויה');
    } finally {
      setLoading(false);
    }
  };

  const handleSignup = async (data: {
    email: string;
    password: string;
    fullName: string;
    role: 'contractor' | 'tenant';
    projectCode?: string;
    unitNumber?: string;
  }) => {
    setLoading(true);
    setError('');
    
    try {
      const { error } = await supabase.auth.signUp({
        email: data.email,
        password: data.password,
        options: {
          data: {
            full_name: data.fullName,
            role: data.role,
            project_code: data.projectCode,
            unit_number: data.unitNumber,
          },
          emailRedirectTo: `${window.location.origin}/auth`
        }
      });

      if (error) {
        setError(error.message);
        toast.error('שגיאה בהרשמה');
      } else {
        toast.success('נרשמת בהצלחה! בדוק את האימייל שלך לאימות');
      }
    } catch (err) {
      setError('שגיאה בלתי צפויה');
      toast.error('שגיאה בלתי צפויה');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center p-4" dir="rtl">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="flex items-center justify-center mb-6">
            <div className="p-4 rounded-2xl shadow-lg bg-blue-500">
              <KeyRound className="h-10 w-10 text-white" />
            </div>
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">KeyFlow</h1>
          <p className="text-gray-600">מערכת ניהול נכסים</p>
        </div>
        
        <Card className="shadow-xl border-0 bg-white">
          <CardHeader className="pb-4">
            <CardTitle className="text-center text-xl">כניסה למערכת</CardTitle>
            <CardDescription className="text-center">
              ברוכים הבאים למערכת ניהול הנכסים שלנו
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
              <TabsList className="grid w-full grid-cols-2 mb-6">
                <TabsTrigger value="login">כניסה</TabsTrigger>
                <TabsTrigger value="signup">הרשמה</TabsTrigger>
              </TabsList>
              
              <TabsContent value="login" className="space-y-4">
                <LoginForm 
                  onSubmit={handleLogin}
                  loading={loading}
                  error={error}
                />
              </TabsContent>
              
              <TabsContent value="signup" className="space-y-4">
                <SignupForm 
                  onSubmit={handleSignup}
                  loading={loading}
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
