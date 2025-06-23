
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';
import { Lock, AlertCircle, CheckCircle } from 'lucide-react';

const ResetPassword = () => {
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [hasToken, setHasToken] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    // Check if we have an access token in the URL hash
    const hash = window.location.hash;
    const urlParams = new URLSearchParams(window.location.search);
    
    console.log('ResetPassword - Hash:', hash);
    console.log('ResetPassword - Search:', window.location.search);
    
    // Check for access token in hash or recovery type in search params
    const hasAccessToken = hash.includes('access_token=');
    const isRecoveryType = urlParams.get('type') === 'recovery';
    
    if (hasAccessToken || isRecoveryType) {
      console.log('Token found, setting hasToken to true');
      setHasToken(true);
      
      if (hasAccessToken) {
        // Extract tokens from hash and set them in the session
        const hashParams = new URLSearchParams(hash.substring(1));
        const accessToken = hashParams.get('access_token');
        const refreshToken = hashParams.get('refresh_token');
        
        if (accessToken) {
          console.log('Setting session with tokens');
          supabase.auth.setSession({
            access_token: accessToken,
            refresh_token: refreshToken || '',
          });
        }
      }
    } else {
      console.log('No recovery token found');
      setError('הקישור אינו תקין או שפג תוקפו');
    }
  }, []);

  const handleReset = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!hasToken) {
      setError('הקישור אינו תקין או שפג תוקפו');
      return;
    }

    if (newPassword.length < 6) {
      setError('הסיסמה חייבת להכיל לפחות 6 תווים');
      return;
    }

    if (newPassword !== confirmPassword) {
      setError('הסיסמאות אינן תואמות');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const { error } = await supabase.auth.updateUser({ 
        password: newPassword 
      });

      if (error) {
        console.error('Password update error:', error);
        if (error.message.includes('session_not_found') || error.message.includes('invalid')) {
          setError('הקישור אינו תקין או שפג תוקפו');
        } else {
          setError('שגיאה באיפוס הסיסמה: ' + error.message);
        }
        toast.error('שגיאה באיפוס הסיסמה');
      } else {
        setSuccess(true);
        toast.success('הסיסמה אופסה בהצלחה');
        
        // Clear URL hash
        window.history.replaceState({}, document.title, window.location.pathname);
        
        // Redirect to login after 3 seconds
        setTimeout(() => {
          navigate('/auth');
        }, 3000);
      }
    } catch (error) {
      console.error('Unexpected error:', error);
      setError('אירעה שגיאה לא צפויה');
      toast.error('אירעה שגיאה לא צפויה');
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50 px-4" dir="rtl">
        <div className="w-full max-w-md bg-white p-8 rounded-xl shadow-lg">
          <div className="text-center">
            <div className="flex items-center justify-center mb-6">
              <div className="bg-green-500 p-4 rounded-2xl shadow-lg">
                <CheckCircle className="h-10 w-10 text-white" />
              </div>
            </div>
            <h2 className="text-2xl font-bold mb-4 text-green-600">הסיסמה אופסה בהצלחה!</h2>
            <p className="text-gray-600 mb-6">
              הסיסמה שלך עודכנה בהצלחה. אתה מועבר לדף הכניסה...
            </p>
            <Button
              onClick={() => navigate('/auth')}
              className="w-full bg-green-500 hover:bg-green-600"
            >
              חזור לדף הכניסה
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50 px-4" dir="rtl">
      <div className="w-full max-w-md bg-white p-8 rounded-xl shadow-lg">
        <div className="text-center mb-8">
          <div className="flex items-center justify-center mb-6">
            <div className="bg-blue-500 p-4 rounded-2xl shadow-lg">
              <Lock className="h-10 w-10 text-white" />
            </div>
          </div>
          <h2 className="text-2xl font-bold mb-2 text-gray-900">איפוס סיסמה</h2>
          <p className="text-gray-600 text-sm">
            הזן סיסמה חדשה כדי להשלים את תהליך איפוס הסיסמה שלך
          </p>
        </div>

        {error && (
          <Alert className="mb-6 border-red-200 bg-red-50">
            <AlertCircle className="h-4 w-4 text-red-500" />
            <AlertDescription className="text-red-700 text-right">
              {error}
            </AlertDescription>
          </Alert>
        )}

        <form onSubmit={handleReset} className="space-y-6">
          <div className="space-y-2">
            <label htmlFor="newPassword" className="text-right block text-sm font-medium text-gray-700">
              סיסמה חדשה
            </label>
            <Input
              id="newPassword"
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              required
              className="text-right h-12 border-gray-200 focus:border-blue-500 focus:ring-blue-500"
              placeholder="הזן סיסמה חדשה..."
              disabled={loading || !hasToken}
              dir="rtl"
              minLength={6}
            />
          </div>

          <div className="space-y-2">
            <label htmlFor="confirmPassword" className="text-right block text-sm font-medium text-gray-700">
              אישור סיסמה
            </label>
            <Input
              id="confirmPassword"
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
              className="text-right h-12 border-gray-200 focus:border-blue-500 focus:ring-blue-500"
              placeholder="הזן שוב את הסיסמה החדשה..."
              disabled={loading || !hasToken}
              dir="rtl"
              minLength={6}
            />
          </div>

          <Button 
            type="submit" 
            className="w-full h-12 bg-blue-500 hover:bg-blue-600 text-white font-medium rounded-lg" 
            disabled={loading || !hasToken || newPassword.length < 6}
          >
            {loading ? 'מאפס...' : 'אפס סיסמה'}
          </Button>

          <div className="text-center">
            <button
              type="button"
              onClick={() => navigate('/auth')}
              className="text-sm text-blue-600 hover:text-blue-500 underline font-medium"
            >
              חזור לדף הכניסה
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ResetPassword;
