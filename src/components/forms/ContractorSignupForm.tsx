
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { Eye, EyeOff } from 'lucide-react';

interface ContractorSignupFormProps {
  onSubmit: (data: {
    email: string;
    password: string;
    fullName: string;
    phone?: string;
    role: 'contractor';
  }) => Promise<void>;
  loading: boolean;
  error: string;
}

export const ContractorSignupForm = ({ onSubmit, loading, error }: ContractorSignupFormProps) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validation
    if (!fullName.trim()) {
      toast.error('נא למלא את השם המלא');
      return;
    }
    
    if (!email.trim()) {
      toast.error('נא למלא את כתובת האימייל');
      return;
    }
    
    if (!password.trim()) {
      toast.error('נא למלא את הסיסמה');
      return;
    }
    
    if (password.length < 6) {
      toast.error('הסיסמה חייבת להכיל לפחות 6 תווים');
      return;
    }

    await onSubmit({
      email,
      password,
      fullName,
      phone: phone.trim() || undefined,
      role: 'contractor'
    });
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
          <Label htmlFor="fullName" className="text-right block text-sm font-medium text-gray-700">
            שם מלא *
          </Label>
          <Input
            id="fullName"
            type="text"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            required
            className="text-right h-12 border-gray-200 focus:border-blue-500 focus:ring-blue-500"
            placeholder="הקלד את השם שלך כאן..."
            disabled={loading}
            dir="rtl"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="email" className="text-right block text-sm font-medium text-gray-700">
            כתובת אימייל *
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
            סיסמה *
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

        <div className="space-y-2">
          <Label htmlFor="phone" className="text-right block text-sm font-medium text-gray-700">
            מספר טלפון (אופציונלי)
          </Label>
          <Input
            id="phone"
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className="text-right h-12 border-gray-200 focus:border-blue-500 focus:ring-blue-500"
            placeholder="הקלד את הטלפון שלך כאן..."
            disabled={loading}
            dir="rtl"
          />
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
        {loading ? 'נרשם...' : 'התחבר כקבלן'}
      </Button>

      <div className="text-center">
        <p className="text-sm text-gray-600">
          עדיין אין לך חשבון?
        </p>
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
