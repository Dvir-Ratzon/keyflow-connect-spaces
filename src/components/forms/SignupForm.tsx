
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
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
      toast.error('אנא הכנס כתובת דוא"ל');
      return;
    }

    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/auth`,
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
        <h2 className="text-xl font-semibold text-gray-900 mb-2">ברוך הבא! הירשם כדייר</h2>
        <p className="text-sm text-gray-600">צור חשבון חדש במערכת</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="fullName" className="text-right block">שם מלא</Label>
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
          <Label htmlFor="email" className="text-right block">דוא"ל</Label>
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
          <Label htmlFor="password" className="text-right block">סיסמה</Label>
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
          <Label htmlFor="projectCode" className="text-right block">קוד פרויקט *</Label>
          <Input
            id="projectCode"
            type="text"
            value={projectCode}
            onChange={(e) => setProjectCode(e.target.value.toUpperCase())}
            required
            className="text-right font-mono text-center tracking-widest"
            placeholder="ABC123"
            maxLength={6}
            disabled={loading}
            dir="ltr"
          />
          <p className="text-xs text-gray-500 text-right">הכנס את קוד הגישה בן 6 התווים שקיבלת מהקבלן</p>
        </div>

        {error && (
          <Alert variant="destructive">
            <AlertDescription className="text-right">{error}</AlertDescription>
          </Alert>
        )}

        <Button type="submit" className="w-full" disabled={loading}>
          {loading ? 'נרשם...' : 'הירשם'}
        </Button>
      </form>

      <div className="mt-4 text-center">
        <p className="text-sm text-gray-600">
          קבלן? 
          <Link 
            to="/signup-contractor" 
            className="text-blue-600 hover:text-blue-500 underline mr-1"
          >
            לחץ כאן להרשמה
          </Link>
        </p>
      </div>
    </div>
  );
};
