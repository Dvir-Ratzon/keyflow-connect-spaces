
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { User, Eye, EyeOff } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

const ResetPassword = () => {
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [sessionSet, setSessionSet] = useState(false);
  const [isValidating, setIsValidating] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const setSession = async () => {
      try {
        console.log('Current URL:', window.location.href);
        console.log('Hash:', window.location.hash);
        console.log('Search:', window.location.search);

        // Get tokens from URL hash (primary method)
        const hashParams = new URLSearchParams(window.location.hash.substring(1));
        const accessToken = hashParams.get('access_token');
        const refreshToken = hashParams.get('refresh_token');
        const type = hashParams.get('type');

        // Also check URL search params as fallback
        const urlParams = new URLSearchParams(window.location.search);
        const accessTokenFromParams = urlParams.get('access_token');
        const refreshTokenFromParams = urlParams.get('refresh_token');
        const typeFromParams = urlParams.get('type');

        const token = accessToken || accessTokenFromParams;
        const refresh = refreshToken || refreshTokenFromParams;
        const tokenType = type || typeFromParams;

        console.log('Token data:', { 
          token: !!token, 
          refresh: !!refresh, 
          type: tokenType,
          hasHash: !!window.location.hash,
          hasSearch: !!window.location.search
        });

        // Check if this is a recovery type token
        if (tokenType !== 'recovery') {
          console.log('Invalid token type:', tokenType);
          setError('קישור לא תקין. נא לבקש קישור איפוס חדש.');
          setIsValidating(false);
          return;
        }

        if (token && refresh) {
          console.log('Setting session with tokens...');
          
          const { data, error } = await supabase.auth.setSession({
            access_token: token,
            refresh_token: refresh
          });

          if (error) {
            console.error('Error setting session:', error);
            setError('קישור לא תקין או פג תוקף. נא לבקש קישור חדש.');
            setIsValidating(false);
            return;
          }

          console.log('Session set successfully:', data);
          setSessionSet(true);
          setIsValidating(false);
        } else {
          console.error('Missing tokens in URL');
          setError('קישור לא תקין או פג תוקף. נא לבקש קישור חדש.');
          setIsValidating(false);
        }
      } catch (err) {
        console.error('Error in setSession:', err);
        setError('שגיאה בטעינת הדף. נא לנסות שוב.');
        setIsValidating(false);
      }
    };

    setSession();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (password !== confirmPassword) {
      setError('הסיסמאות אינן תואמות');
      return;
    }

    if (password.length < 6) {
      setError('הסיסמה חייבת להכיל לפחות 6 תווים');
      return;
    }

    setLoading(true);
    setError('');

    try {
      console.log('Updating password...');
      
      const { error } = await supabase.auth.updateUser({
        password: password
      });

      if (error) {
        console.error('Password update error:', error);
        throw error;
      }

      console.log('Password updated successfully');
      toast.success('הסיסמה עודכנה בהצלחה!');
      
      // Sign out and redirect to login
      await supabase.auth.signOut();
      
      setTimeout(() => {
        navigate('/auth');
      }, 1500);

    } catch (err: any) {
      console.error('Password update error:', err);
      setError(err.message || 'שגיאה בעדכון הסיסמה');
      toast.error('שגיאה בעדכון הסיסמה');
    } finally {
      setLoading(false);
    }
  };

  if (isValidating) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center p-4" dir="rtl">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">מאמת קישור...</p>
        </div>
      </div>
    );
  }

  if (error && !sessionSet) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center p-4" dir="rtl">
        <div className="w-full max-w-md">
          <div className="text-center mb-8">
            <div className="flex items-center justify-center mb-6">
              <div className="bg-red-500 p-4 rounded-2xl shadow-lg">
                <User className="h-10 w-10 text-white" />
              </div>
            </div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">שגיאה</h1>
            <p className="text-gray-600">קישור לא תקין או פג תוקף</p>
          </div>
          
          <Card className="shadow-xl border-0 bg-white">
            <CardContent className="p-8">
              <div className="text-center space-y-4">
                <div className="bg-red-100 p-4 rounded-lg">
                  <p className="text-red-600 font-medium">שגיאה</p>
                  <p className="text-red-500 text-sm mt-1">{error}</p>
                </div>
                <Button 
                  onClick={() => navigate('/forgot-password')}
                  className="w-full h-12 bg-green-500 hover:bg-green-600 text-white font-medium rounded-lg"
                >
                  בקש קישור חדש
                </Button>
                <Button 
                  variant="outline"
                  onClick={() => navigate('/auth')}
                  className="w-full h-12 font-medium rounded-lg"
                >
                  חזור לדף ההתחברות
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center p-4" dir="rtl">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="flex items-center justify-center mb-6">
            <div className="bg-green-500 p-4 rounded-2xl shadow-lg">
              <User className="h-10 w-10 text-white" />
            </div>
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">עדכון סיסמה</h1>
          <p className="text-gray-600">הזן סיסמה חדשה לחשבון שלך</p>
        </div>
        
        <Card className="shadow-xl border-0 bg-white">
          <CardContent className="p-8">
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="password" className="text-right block text-sm font-medium text-gray-700">
                    סיסמה חדשה
                  </Label>
                  <div className="relative">
                    <Input
                      id="password"
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                      className="text-right h-12 border-gray-200 focus:border-green-500 focus:ring-green-500 pl-10"
                      placeholder="הקלד סיסמה חדשה..."
                      disabled={loading}
                      dir="rtl"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                    >
                      {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                    </button>
                  </div>
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="confirmPassword" className="text-right block text-sm font-medium text-gray-700">
                    אישור סיסמה
                  </Label>
                  <div className="relative">
                    <Input
                      id="confirmPassword"
                      type={showConfirmPassword ? 'text' : 'password'}
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      required
                      className="text-right h-12 border-gray-200 focus:border-green-500 focus:ring-green-500 pl-10"
                      placeholder="הקלד את הסיסמה שוב..."
                      disabled={loading}
                      dir="rtl"
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                    >
                      {showConfirmPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                    </button>
                  </div>
                </div>
              </div>

              {error && (
                <Alert variant="destructive" className="text-right">
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}

              <Button 
                type="submit" 
                className="w-full h-12 bg-green-500 hover:bg-green-600 text-white font-medium rounded-lg" 
                disabled={loading}
              >
                {loading ? 'מעדכן...' : 'עדכן סיסמה'}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default ResetPassword;
