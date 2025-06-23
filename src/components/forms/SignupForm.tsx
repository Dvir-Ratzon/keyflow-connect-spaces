
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { Eye, EyeOff } from 'lucide-react';

interface SignupFormProps {
  onSubmit: (data: {
    email: string;
    password: string;
    fullName: string;
    role: 'contractor' | 'tenant';
    projectCode?: string;
    unitNumber?: string;
  }) => Promise<void>;
  loading: boolean;
  error: string;
}

export const SignupForm = ({ onSubmit, loading, error }: SignupFormProps) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [projectCode, setProjectCode] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [resetLoading, setResetLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !email.trim() || !password.trim() || !projectCode.trim()) {
      toast.error('נא למלא את כל השדות');
      return;
    }
    await onSubmit({
      email,
      password,
      fullName,
      role: 'tenant', // Always tenant for this form
      projectCode,
      unitNumber: undefined // Removed unit number field
    });
  };

  const handleForgotPassword = async () => {
    if (!email.trim()) {
      toast.error('אנא הכנס כתובת דוא"ל קודם');
      return;
    }

    setResetLoading(true);
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/reset-password`
      });

      if (error) {
        toast.error('שגיאה בשליחת קישור איפוס הסיסמה');
        console.error('Reset password error:', error);
      } else {
        toast.success('קישור לאיפוס סיסמה נשלח לכתובת האימייל שלך');
      }
    } catch (err) {
      toast.error('שגיאה בלתי צפויה');
      console.error('Unexpected error:', err);
    } finally {
      setResetLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="fullName" className="text-right block text-sm font-medium text-gray-700">
            שם מלא
          </Label>
          <Input
            id="fullName"
            type="text"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            required
            className="text-right h-12 border-gray-200 focus:border-green-500 focus:ring-green-500"
            placeholder="הקלד את השם שלך כאן..."
            disabled={loading}
            dir="rtl"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="email" className="text-right block text-sm font-medium text-gray-700">
            כתובת אימייל
          </Label>
          <Input
            id="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            className="text-right h-12 border-gray-200 focus:border-green-500 focus:ring-green-500"
            placeholder="הקלד את האימייל שלך כאן..."
            disabled={loading}
            dir="rtl"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="password" className="text-right block text-sm font-medium text-gray-700">
            סיסמה
          </Label>
          <div className="relative">
            <Input
              id="password"
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="text-right h-12 border-gray-200 focus:border-green-500 focus:ring-green-500 pl-10"
              placeholder="הקלד את הסיסמה שלך כאן..."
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
          <Label htmlFor="projectCode" className="text-right block text-sm font-medium text-gray-700">
            קוד פרויקט *
          </Label>
          <Input
            id="projectCode"
            type="text"
            value={projectCode}
            onChange={(e) => setProjectCode(e.target.value.toUpperCase())}
            required
            className="text-center h-12 border-gray-200 focus:border-green-500 focus:ring-green-500 font-mono tracking-widest"
            placeholder="ABC123"
            maxLength={6}
            disabled={loading}
            dir="ltr"
          />
          <p className="text-xs text-gray-500 text-right">הכנס את קוד הגישה בן 6 התווים שקיבלת מהקבלן</p>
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
        {loading ? 'נרשם...' : 'התחבר כדייר'}
      </Button>

      <div className="text-center space-y-3">
        <button
          type="button"
          onClick={handleForgotPassword}
          disabled={resetLoading}
          className="text-sm text-gray-500 hover:text-gray-700 underline"
        >
          {resetLoading ? 'שולח...' : 'שכחתי סיסמה'}
        </button>
        
        <div>
          <Link 
            to="/signup-contractor" 
            className="text-sm text-green-600 hover:text-green-500 underline mr-1 font-medium"
          >
            אתה קבלן? לחץ כאן להרשמה
          </Link>
        </div>
      </div>
    </form>
  );
};
