
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { Eye, EyeOff } from 'lucide-react';

interface ContractorLoginFormProps {
  onSubmit: (data: { email: string; password: string }) => Promise<void>;
  loading: boolean;
  error: string;
}

export const ContractorLoginForm = ({ onSubmit, loading, error }: ContractorLoginFormProps) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!email.trim() || !password.trim()) {
      toast.error('נא למלא את כל השדות');
      return;
    }

    await onSubmit({ email, password });
  };

  const handleForgotPassword = async () => {
    if (!email.trim()) {
      toast.error('אנא הכנס כתובת דוא"ל');
      return;
    }

    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/login-contractor`,
      });

      if (error) {
        toast.error('שגיאה בשליחת הודעת איפוס סיסמה');
      } else {
        toast.success('הודעת איפוס סיסמה נשלחה לדוא"ל שלך');
      }
    } catch (err) {
      toast.error('שגיאה בשליחת הודעת איפוס סיסמה');
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="space-y-4">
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
            className="text-right h-12 border-gray-200 focus:border-blue-500 focus:ring-blue-500"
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
              className="text-right h-12 border-gray-200 focus:border-blue-500 focus:ring-blue-500 pl-10"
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
      </div>

      {error && (
        <Alert variant="destructive" className="text-right">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      <Button 
        type="submit" 
        className="w-full h-12 bg-blue-500 hover:bg-blue-600 text-white font-medium rounded-lg" 
        disabled={loading}
      >
        {loading ? 'מתחבר...' : 'התחבר כקבלן'}
      </Button>

      <div className="text-center">
        <button
          type="button"
          onClick={handleForgotPassword}
          className="text-sm text-gray-500 hover:text-gray-700 underline"
          disabled={loading}
        >
          עדיין אין לך חשבון?
        </button>
      </div>

      <div className="text-center">
        <button
          type="button"
          onClick={handleForgotPassword}
          className="text-sm text-blue-600 hover:text-blue-500 underline font-medium"
          disabled={loading}
        >
          הירשם כאן
        </button>
      </div>
    </form>
  );
};
