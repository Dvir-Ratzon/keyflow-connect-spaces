
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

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
    <div className="space-y-6">
      <div className="text-center">
        <h2 className="text-xl font-semibold text-gray-900 mb-2">הרשמה לקבלנים</h2>
        <p className="text-sm text-gray-600">צור חשבון חדש במערכת KeyFlow</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="fullName" className="text-right block">שם מלא *</Label>
          <Input
            id="fullName"
            type="text"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            required
            className="text-right"
            placeholder="שם פרטי ומשפחה"
            disabled={loading}
            dir="rtl"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="email" className="text-right block">כתובת אימייל *</Label>
          <Input
            id="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            className="text-right"
            placeholder="example@email.com"
            disabled={loading}
            dir="rtl"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="password" className="text-right block">סיסמה *</Label>
          <Input
            id="password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            className="text-right"
            placeholder="••••••••"
            disabled={loading}
            dir="rtl"
          />
          <div className="text-left">
            <button
              type="button"
              onClick={handleForgotPassword}
              className="text-sm text-blue-600 hover:text-blue-500 underline"
              disabled={loading}
            >
              שכחתי סיסמה?
            </button>
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="phone" className="text-right block">מספר טלפון (אופציונלי)</Label>
          <Input
            id="phone"
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className="text-right"
            placeholder="050-1234567"
            disabled={loading}
            dir="rtl"
          />
        </div>

        {error && (
          <Alert variant="destructive">
            <AlertDescription className="text-right">{error}</AlertDescription>
          </Alert>
        )}

        <Button type="submit" className="w-full" disabled={loading}>
          {loading ? 'נרשם...' : 'הרשם כקבלן'}
        </Button>
      </form>
    </div>
  );
};
