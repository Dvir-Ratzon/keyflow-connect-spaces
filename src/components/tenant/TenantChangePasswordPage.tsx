
import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Lock, Eye, EyeOff } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { useNavigate } from 'react-router-dom';

const TenantChangePasswordPage = () => {
  const navigate = useNavigate();
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!currentPassword || !newPassword || !confirmPassword) {
      toast.error('יש למלא את כל השדות');
      return;
    }
    
    if (newPassword.length < 6) {
      toast.error('הסיסמה החדשה חייבת להיות באורך של לפחות 6 תווים');
      return;
    }
    
    if (newPassword !== confirmPassword) {
      toast.error('הסיסמאות החדשות לא תואמות');
      return;
    }
    
    setIsChangingPassword(true);
    
    try {
      const { error } = await supabase.auth.updateUser({ password: newPassword });
      
      if (error) {
        throw error;
      }
      
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      toast.success('הסיסמה שונתה בהצלחה!');
      
      // Navigate back to settings after successful change
      setTimeout(() => {
        navigate('/tenant/settings');
      }, 2000);
      
    } catch (error: any) {
      console.error('Password change error:', error);
      toast.error('שגיאה בשינוי הסיסמה: ' + (error.message || 'נסה שוב'));
    } finally {
      setIsChangingPassword(false);
    }
  };

  const handleGoBack = () => {
    navigate('/tenant/settings');
  };

  return (
    <div className="min-h-screen bg-gray-50 px-3 sm:px-4 py-4 sm:py-6 md:p-6" dir="rtl">
      <div className="max-w-md sm:max-w-2xl mx-auto space-y-4 sm:space-y-6">
        {/* Header */}
        <div className="bg-gradient-to-l from-blue-50 to-indigo-50 rounded-lg sm:rounded-xl p-3 sm:p-4 md:p-6 border border-blue-100">
          <div className="flex flex-col gap-3 sm:gap-4">
            <div className="text-center sm:text-right">
              <h1 className="text-xl sm:text-2xl md:text-3xl font-bold text-gray-900 mb-1 sm:mb-2 flex items-center justify-center sm:justify-start gap-2 sm:gap-3">
                <Lock className="h-5 w-5 sm:h-6 sm:w-6 md:h-8 md:w-8 text-blue-600 flex-shrink-0" />
                <span className="break-words">שינוי סיסמה</span>
              </h1>
              <p className="text-sm sm:text-base md:text-base text-gray-600">עדכן את הסיסמה שלך לחשבון המערכת</p>
            </div>
          </div>
        </div>

        <Card className="bg-white shadow-sm border border-gray-100">
          <CardHeader className="px-3 sm:px-4 md:px-6 py-4 sm:py-5">
            <CardTitle className="flex items-center gap-2 text-lg sm:text-xl">
              <Lock className="h-4 w-4 sm:h-5 sm:w-5 text-blue-600" />
              <span className="text-sm sm:text-base md:text-lg">הזן פרטי סיסמה</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="px-3 sm:px-4 md:px-6 pb-4 sm:pb-6">
            <form className="space-y-4 sm:space-y-6" onSubmit={handleChangePassword} autoComplete="off">
              {/* Current Password */}
              <div className="space-y-1.5 sm:space-y-2">
                <Label htmlFor="current-password" className="text-sm font-medium text-gray-700">
                  סיסמה נוכחית
                </Label>
                <div className="relative">
                  <Input
                    id="current-password"
                    type={showCurrentPassword ? "text" : "password"}
                    value={currentPassword}
                    onChange={e => setCurrentPassword(e.target.value)}
                    autoComplete="current-password"
                    className="border-gray-300 focus:border-blue-500 focus:ring-blue-500 pr-10 text-sm sm:text-base h-11 sm:h-12"
                    placeholder="הזן את הסיסמה הנוכחית"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                    className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700 p-1"
                  >
                    {showCurrentPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              {/* New Password */}
              <div className="space-y-1.5 sm:space-y-2">
                <Label htmlFor="new-password" className="text-sm font-medium text-gray-700">
                  סיסמה חדשה
                </Label>
                <div className="relative">
                  <Input
                    id="new-password"
                    type={showNewPassword ? "text" : "password"}
                    value={newPassword}
                    onChange={e => setNewPassword(e.target.value)}
                    autoComplete="new-password"
                    className="border-gray-300 focus:border-blue-500 focus:ring-blue-500 pr-10 text-sm sm:text-base h-11 sm:h-12"
                    placeholder="הזן סיסמה חדשה (לפחות 6 תווים)"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowNewPassword(!showNewPassword)}
                    className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700 p-1"
                  >
                    {showNewPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
                <p className="text-xs text-gray-500">הסיסמה חייבת להיות באורך של לפחות 6 תווים</p>
              </div>

              {/* Confirm Password */}
              <div className="space-y-1.5 sm:space-y-2">
                <Label htmlFor="confirm-password" className="text-sm font-medium text-gray-700">
                  אימות סיסמה חדשה
                </Label>
                <div className="relative">
                  <Input
                    id="confirm-password"
                    type={showConfirmPassword ? "text" : "password"}
                    value={confirmPassword}
                    onChange={e => setConfirmPassword(e.target.value)}
                    autoComplete="new-password"
                    className="border-gray-300 focus:border-blue-500 focus:ring-blue-500 pr-10 text-sm sm:text-base h-11 sm:h-12"
                    placeholder="הזן שוב את הסיסמה החדשה"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700 p-1"
                  >
                    {showConfirmPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row gap-3 pt-3 sm:pt-4 border-t">
                <Button 
                  type="submit" 
                  className="flex-1 bg-blue-600 hover:bg-blue-700 text-white shadow-md hover:shadow-lg transition-all duration-200 h-11 sm:h-12 text-sm sm:text-base" 
                  disabled={isChangingPassword}
                >
                  <Lock className="h-4 w-4 ml-2" />
                  {isChangingPassword ? 'מעדכן...' : 'שנה סיסמה'}
                </Button>
                <Button 
                  type="button"
                  variant="outline" 
                  onClick={handleGoBack}
                  className="hover:bg-gray-50 h-11 sm:h-12 text-sm sm:text-base"
                >
                  ביטול
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default TenantChangePasswordPage;
