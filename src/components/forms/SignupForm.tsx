
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Building2, Users } from 'lucide-react';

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
  const [role, setRole] = useState<'contractor' | 'tenant'>('tenant');
  const [projectCode, setProjectCode] = useState('');
  const [unitNumber, setUnitNumber] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await onSubmit({
      email,
      password,
      fullName,
      role,
      projectCode,
      unitNumber
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="fullName">שם מלא</Label>
        <Input
          id="fullName"
          type="text"
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
          required
          className="text-right"
          placeholder="שם פרטי ומשפחה"
          disabled={loading}
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="email">דוא"ל</Label>
        <Input
          id="email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          className="text-right"
          placeholder="example@email.com"
          disabled={loading}
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="password">סיסמה</Label>
        <Input
          id="password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          className="text-right"
          placeholder="••••••••"
          disabled={loading}
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="role">סוג משתמש</Label>
        <Select 
          value={role} 
          onValueChange={(value: 'contractor' | 'tenant') => {
            setRole(value);
            if (value === 'contractor') {
              setProjectCode('');
              setUnitNumber('');
            }
          }}
          disabled={loading}
        >
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="tenant">
              <div className="flex items-center gap-2">
                <Users className="h-4 w-4" />
                דייר
              </div>
            </SelectItem>
            <SelectItem value="contractor">
              <div className="flex items-center gap-2">
                <Building2 className="h-4 w-4" />
                קבלן
              </div>
            </SelectItem>
          </SelectContent>
        </Select>
      </div>

      {role === 'tenant' && (
        <>
          <div className="space-y-2">
            <Label htmlFor="projectCode">קוד פרויקט *</Label>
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
            />
            <p className="text-xs text-gray-500">הכנס את קוד הגישה בן 6 התווים שקיבלת מהקבלן</p>
          </div>
          <div className="space-y-2">
            <Label htmlFor="unitNumber">מספר יחידה (אופציונלי)</Label>
            <Input
              id="unitNumber"
              type="text"
              value={unitNumber}
              onChange={(e) => setUnitNumber(e.target.value)}
              className="text-right"
              placeholder="דירה 5, חנות 2, וכו'"
              disabled={loading}
            />
          </div>
        </>
      )}

      {error && (
        <Alert variant="destructive">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}
      <Button type="submit" className="w-full" disabled={loading}>
        {loading ? 'נרשם...' : 'הירשם'}
      </Button>
    </form>
  );
};
