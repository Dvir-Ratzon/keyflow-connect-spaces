
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Lock } from 'lucide-react';
import { BackToSettingsButton } from '@/components/navigation/BackToSettingsButton';
import { ChangePasswordForm } from '@/components/forms/ChangePasswordForm';
import { usePasswordChangeNavigation } from '@/hooks/usePasswordChangeNavigation';

const ChangePassword = () => {
  const { navigateToSettings } = usePasswordChangeNavigation();

  return (
    <div className="min-h-screen bg-gray-50 py-8" dir="rtl">
      <div className="max-w-2xl mx-auto px-4">
        <div className="mb-6">
          <BackToSettingsButton />
          <h1 className="text-3xl font-bold text-gray-900">עדכון סיסמה</h1>
          <p className="text-gray-600 mt-2">עדכן את סיסמת החשבון שלך</p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Lock className="h-5 w-5" />
              עדכון סיסמה
            </CardTitle>
            <CardDescription>
              הגדר סיסמה חדשה לחשבון שלך
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ChangePasswordForm onSuccess={navigateToSettings} />
            <div className="flex flex-col sm:flex-row gap-3 pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={navigateToSettings}
                className="w-full sm:w-auto"
              >
                ביטול
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default ChangePassword;
