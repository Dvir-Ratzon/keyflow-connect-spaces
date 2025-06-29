
import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { toast } from '@/components/ui/use-toast';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Eye, EyeOff, KeyRound, AlertTriangle } from 'lucide-react';

const ResetPassword = () => {
  console.log('🔥 ResetPassword component started rendering');
  
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [debugInfo, setDebugInfo] = useState('');

  // Always show debug info in development
  useEffect(() => {
    try {
      console.log('🔥 ResetPassword useEffect started');
      console.log('🔥 Current URL:', window.location.href);
      console.log('🔥 Search params:', Object.fromEntries(searchParams.entries()));
      console.log('🔥 Hash:', window.location.hash);
      
      const debugData = {
        url: window.location.href,
        searchParams: Object.fromEntries(searchParams.entries()),
        hash: window.location.hash,
        timestamp: new Date().toISOString()
      };
      
      setDebugInfo(JSON.stringify(debugData, null, 2));
      console.log('🔥 Debug info set:', debugData);
    } catch (err) {
      console.error('❌ ResetPassword useEffect error:', err);
    }
  }, [searchParams]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    console.log('🔥 Form submitted');
    
    if (password !== confirmPassword) {
      setError('הסיסמאות לא תואמות');
      return;
    }
    
    if (password.length < 6) {
      setError('הסיסמה חייבת להכיל לפחות 6 תווים');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const { error } = await supabase.auth.updateUser({ password });

      if (error) {
        console.error('❌ Password update error:', error);
        setError('שגיאה בשינוי הסיסמה: ' + error.message);
      } else {
        console.log('✅ Password updated successfully');
        setSuccess(true);
        
        toast({
          title: 'הסיסמה שונתה בהצלחה!',
          description: 'כעת תוכל להתחבר עם הסיסמה החדשה',
        });

        setTimeout(() => {
          navigate('/auth');
        }, 2000);
      }
    } catch (err) {
      console.error('❌ Submit error:', err);
      setError('שגיאה בשינוי הסיסמה. נסה שוב.');
    } finally {
      setLoading(false);
    }
  };

  console.log('🔥 About to render, state:', {
    success,
    error: !!error,
    loading,
    hasPassword: !!password,
    hasConfirmPassword: !!confirmPassword
  });

  try {
    // Success state
    if (success) {
      console.log('🔥 Rendering success state');
      return (
        <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center p-4" dir="rtl">
          <div className="w-full max-w-md">
            <div className="text-center mb-8">
              <div className="flex items-center justify-center mb-6">
                <div className="bg-green-500 p-4 rounded-2xl shadow-lg">
                  <KeyRound className="h-10 w-10 text-white" />
                </div>
              </div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">הסיסמה שונתה</h1>
              <p className="text-gray-600">הסיסמה עודכנה בהצלחה</p>
            </div>

            <Card className="shadow-xl border-0 bg-white">
              <CardContent className="p-8">
                <div className="text-center space-y-4">
                  <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                    <p className="text-green-800 font-medium">
                      הסיסמה שלך שונתה בהצלחה!
                    </p>
                    <p className="text-green-700 text-sm mt-1">
                      כעת תוכל להתחבר עם הסיסמה החדשה
                    </p>
                  </div>

                  <Button
                    onClick={() => navigate('/auth')}
                    className="w-full h-12 bg-green-500 hover:bg-green-600 text-white font-medium"
                  >
                    המשך להתחברות
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      );
    }

    // Main render - always show the form
    console.log('🔥 Rendering main form');
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center p-4" dir="rtl">
        <div className="w-full max-w-md">
          <div className="text-center mb-8">
            <div className="flex items-center justify-center mb-6">
              <div className="bg-blue-500 p-4 rounded-2xl shadow-lg">
                <KeyRound className="h-10 w-10 text-white" />
              </div>
            </div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">איפוס סיסמה</h1>
            <p className="text-gray-600">הזן סיסמה חדשה</p>
          </div>

          <Card className="shadow-xl border-0 bg-white">
            <CardContent className="p-8">
              {error && (
                <Alert variant="destructive" className="mb-6 text-right">
                  <AlertTriangle className="h-4 w-4" />
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}

              {/* Debug information - always show in development */}
              {process.env.NODE_ENV === 'development' && (
                <div className="mb-6 p-4 bg-gray-100 rounded-lg">
                  <h3 className="font-bold mb-2">Debug Info:</h3>
                  <pre className="text-xs overflow-auto">{debugInfo}</pre>
                </div>
              )}
              
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="space-y-2">
                  <Label htmlFor="password" className="text-right block">
                    סיסמה חדשה
                  </Label>
                  <div className="relative">
                    <Input
                      id="password"
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                      minLength={6}
                      placeholder="הקלד סיסמה חדשה"
                      disabled={loading}
                      className="text-right pr-12"
                      dir="rtl"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"
                    >
                      {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                    </button>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="confirmPassword" className="text-right block">
                    אימות סיסמה
                  </Label>
                  <div className="relative">
                    <Input
                      id="confirmPassword"
                      type={showConfirmPassword ? 'text' : 'password'}
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      required
                      placeholder="הקלד שוב את הסיסמה"
                      disabled={loading}
                      className="text-right pr-12"
                      dir="rtl"
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"
                    >
                      {showConfirmPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                    </button>
                  </div>
                </div>
                
                <Button type="submit" className="w-full" disabled={loading}>
                  {loading ? 'מאפס סיסמה...' : 'איפוס סיסמה'}
                </Button>

                <div className="text-center">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => navigate('/auth')}
                    className="w-full"
                  >
                    חזור לדף הכניסה
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
          
          {/* Always show a footer to confirm page is rendering */}
          <div className="text-center mt-4 text-xs text-gray-500">
            🔥 ResetPassword component rendered successfully - {new Date().toLocaleTimeString()}
          </div>
        </div>
      </div>
    );
  } catch (renderError) {
    console.error('❌ ResetPassword render error:', renderError);
    return (
      <div style={{ padding: '20px', fontFamily: 'Arial, sans-serif', direction: 'rtl' }}>
        <h1 style={{ color: 'red' }}>שגיאה בעמוד איפוס הסיסמה</h1>
        <p>אירעה שגיאה בטעינת עמוד איפוס הסיסמה.</p>
        <p>Error: {String(renderError)}</p>
        <button onClick={() => window.location.reload()} style={{ padding: '10px 20px', marginTop: '10px' }}>
          רענן דף
        </button>
      </div>
    );
  }
};

export default ResetPassword;
