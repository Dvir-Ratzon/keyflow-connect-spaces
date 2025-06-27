
import { useState } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Mail, CheckCircle } from 'lucide-react';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';

interface ForgotPasswordModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export const ForgotPasswordModal = ({ open, onOpenChange }: ForgotPasswordModalProps) => {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!email.trim()) {
      toast.error('אנא הזן כתובת אימייל');
      return;
    }

    setLoading(true);

    try {
      // Use the base URL without specific page to allow the RecoveryRedirect component to handle routing
      const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
        redirectTo: `${window.location.origin}/`,
      });

      if (error) {
        console.error('Password reset error:', error);
        toast.error('שגיאה בשליחת אימייל איפוס סיסמה: ' + error.message);
        return;
      }

      setSuccess(true);
      toast.success('אימייל איפוס סיסמה נשלח בהצלחה!');

    } catch (error) {
      console.error('Unexpected error:', error);
      toast.error('אירעה שגיאה לא צפויה');
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setEmail('');
    setSuccess(false);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-md" dir="rtl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            {success ? (
              <>
                <CheckCircle className="h-5 w-5 text-green-600" />
                אימייל נשלח בהצלחה
              </>
            ) : (
              <>
                <Mail className="h-5 w-5" />
                שכחתי את הסיסמה
              </>
            )}
          </DialogTitle>
          <DialogDescription>
            {success
              ? 'נשלח קישור לאיפוס סיסמה לכתובת המייל שלך'
              : 'הזן את כתובת האימייל שלך ונשלח לך קישור לאיפוס הסיסמה'
            }
          </DialogDescription>
        </DialogHeader>

        {success ? (
          <div className="space-y-4">
            <Alert>
              <AlertDescription className="text-right">
                נשלח קישור לאיפוס סיסמה לכתובת המייל שלך. הקישור יכניס אותך ישירות לעמוד איפוס הסיסמה.
                <br /><br />
                <strong>שלב הבא:</strong> בדוק את תיבת הדואר שלך (כולל תיקיית ספאם) ולחץ על הקישור.
              </AlertDescription>
            </Alert>
            <Button onClick={handleClose} className="w-full">
              סגור
            </Button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="reset-email" className="text-right">
                כתובת אימייל
              </Label>
              <Input
                id="reset-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="הזן את כתובת האימייל שלך"
                required
                disabled={loading}
                className="text-right"
                dir="rtl"
              />
            </div>

            <div className="flex flex-col gap-2">
              <Button
                type="submit"
                disabled={loading}
                className="w-full"
              >
                {loading ? 'שולח...' : 'שלח קישור איפוס סיסמה'}
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={handleClose}
                disabled={loading}
                className="w-full"
              >
                ביטול
              </Button>
            </div>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
};
