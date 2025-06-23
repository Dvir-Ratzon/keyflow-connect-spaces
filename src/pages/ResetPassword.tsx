import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';

const ResetPassword = () => {
  const [newPassword, setNewPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleReset = async () => {
    setLoading(true);
    const { error } = await supabase.auth.updateUser({ password: newPassword });
    setLoading(false);

    if (error) {
      toast.error('שגיאה באיפוס הסיסמה: ' + error.message);
    } else {
      toast.success('הסיסמה אופסה בהצלחה');
      navigate('/auth');
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50 px-4" dir="rtl">
      <div className="w-full max-w-md bg-white p-8 rounded-xl shadow-lg">
        <h2 className="text-2xl font-bold mb-4 text-center">איפוס סיסמה</h2>
        <p className="text-gray-600 text-sm mb-6 text-center">
          הזן סיסמה חדשה כדי להשלים את תהליך איפוס הסיסמה שלך.
        </p>
        <Input
          type="password"
          placeholder="סיסמה חדשה"
          value={newPassword}
          onChange={(e) => setNewPassword(e.target.value)}
          className="mb-4"
        />
        <Button
          onClick={handleReset}
          disabled={loading || newPassword.length < 6}
          className="w-full"
        >
          {loading ? 'מאפס...' : 'אפס סיסמה'}
        </Button>
      </div>
    </div>
  );
};

export default ResetPassword;
