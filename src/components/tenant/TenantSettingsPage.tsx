import React, { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Settings, Save, User, Mail, Phone, MapPin, Edit, Calendar, Shield, Lock } from 'lucide-react';
import { toast } from 'sonner';

const TenantSettingsPage = () => {
  const { profile } = useAuth();
  const queryClient = useQueryClient();
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    full_name: profile?.full_name || '',
    phone: profile?.phone || '',
    company_address: profile?.company_address || '',
  });

  // Password change state
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isChangingPassword, setIsChangingPassword] = useState(false);

  const updateProfileMutation = useMutation({
    mutationFn: async (data: typeof formData) => {
      if (!profile?.id) throw new Error('No profile ID');
      const { error } = await supabase
        .from('profiles')
        .update(data)
        .eq('id', profile.id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['profile'] });
      setIsEditing(false);
      toast.success('הפרופיל עודכן בהצלחה');
    },
    onError: () => {
      toast.error('שגיאה בעדכון הפרופיל');
    },
  });

  const handleProfileSave = () => {
    updateProfileMutation.mutate(formData);
  };

  const handleProfileCancel = () => {
    setFormData({
      full_name: profile?.full_name || '',
      phone: profile?.phone || '',
      company_address: profile?.company_address || '',
    });
    setIsEditing(false);
  };

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map(n => n[0])
      .join('')
      .toUpperCase();
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('he-IL', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  // Password change handler
  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentPassword || !newPassword || !confirmPassword) {
      toast.error('יש למלא את כל השדות');
      return;
    }
    if (newPassword !== confirmPassword) {
      toast.error('הסיסמאות החדשות לא תואמות');
      return;
    }
    setIsChangingPassword(true);
    // Supabase: change password (simulate, as real change requires re-auth)
    const { error } = await supabase.auth.updateUser({ password: newPassword });
    setIsChangingPassword(false);
    if (error) {
      toast.error('שגיאה בשינוי הסיסמה: ' + error.message);
    } else {
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      toast.success('הסיסמה שונתה בהצלחה!');
    }
  };

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6" dir="rtl">
      {/* Header */}
      <div className="bg-gradient-to-l from-indigo-50 to-purple-50 rounded-xl p-6 border border-indigo-100">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2 flex items-center gap-3">
              <Settings className="h-8 w-8 text-indigo-600" />
              הגדרות מערכת
            </h1>
            <p className="text-gray-600">נהל את הפרופיל שלך</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Profile Picture Card */}
        <Card className="bg-white shadow-sm border border-gray-100">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <User className="h-5 w-5" />
              תמונת פרופיל
            </CardTitle>
          </CardHeader>
          <CardContent className="text-center">
            <Avatar className="h-32 w-32 mx-auto mb-6 border-4 border-purple-100">
              <AvatarFallback className="bg-gradient-to-br from-purple-500 to-pink-500 text-white text-3xl font-bold">
                {profile?.full_name ? getInitials(profile.full_name) : 'ד'}
              </AvatarFallback>
            </Avatar>
            <h3 className="text-xl font-semibold mb-2">{profile?.full_name || 'דייר'}</h3>
            <p className="text-sm text-gray-600 mb-4">דייר פעיל</p>
            <Button variant="outline" size="sm" className="w-full">
              <User className="h-4 w-4 ml-2" />
              שנה תמונה
            </Button>
          </CardContent>
        </Card>

        {/* Profile Information Card */}
        <Card className="lg:col-span-2 bg-white shadow-sm border border-gray-100">
          <CardHeader>
            <div className="flex justify-between items-center">
              <CardTitle className="flex items-center gap-2">
                <User className="h-5 w-5" />
                פרטים אישיים
              </CardTitle>
              {!isEditing && (
                <Button 
                  onClick={() => setIsEditing(true)}
                  className="bg-purple-600 hover:bg-purple-700 text-white shadow-md hover:shadow-lg transition-all duration-200"
                >
                  <Edit className="h-4 w-4 ml-2" />
                  ערוך פרטים
                </Button>
              )}
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label htmlFor="full_name" className="text-sm font-medium text-gray-700">שם מלא</Label>
                {isEditing ? (
                  <Input
                    id="full_name"
                    value={formData.full_name}
                    onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
                    className="border-gray-300 focus:border-purple-500 focus:ring-purple-500"
                  />
                ) : (
                  <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg border">
                    <User className="h-5 w-5 text-gray-500" />
                    <span className="font-medium">{profile?.full_name || 'לא הוגדר'}</span>
                  </div>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="email" className="text-sm font-medium text-gray-700">אימייל</Label>
                <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg border">
                  <Mail className="h-5 w-5 text-gray-500" />
                  <span className="font-medium">{profile?.email}</span>
                </div>
                <p className="text-xs text-gray-500">לא ניתן לשנות את כתובת האימייל</p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="phone" className="text-sm font-medium text-gray-700">טלפון</Label>
                {isEditing ? (
                  <Input
                    id="phone"
                    type="tel"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    className="border-gray-300 focus:border-purple-500 focus:ring-purple-500"
                    placeholder="05X-XXXXXXX"
                  />
                ) : (
                  <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg border">
                    <Phone className="h-5 w-5 text-gray-500" />
                    <span className="font-medium">{profile?.phone || 'לא הוגדר'}</span>
                  </div>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="company_address" className="text-sm font-medium text-gray-700">כתובת</Label>
                {isEditing ? (
                  <Input
                    id="company_address"
                    value={formData.company_address}
                    onChange={(e) => setFormData({ ...formData, company_address: e.target.value })}
                    className="border-gray-300 focus:border-purple-500 focus:ring-purple-500"
                    placeholder="רחוב, עיר, מיקוד"
                  />
                ) : (
                  <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg border">
                    <MapPin className="h-5 w-5 text-gray-500" />
                    <span className="font-medium">{profile?.company_address || 'לא הוגדר'}</span>
                  </div>
                )}
              </div>
            </div>

            <div className="border-t pt-6">
              <h4 className="text-lg font-semibold mb-4 flex items-center gap-2">
                <Shield className="h-5 w-5 text-purple-600" />
                מידע נוסף
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label className="text-sm font-medium text-gray-700">תפקיד</Label>
                  <div className="flex items-center gap-3 p-3 bg-purple-50 rounded-lg border border-purple-200">
                    <User className="h-5 w-5 text-purple-600" />
                    <span className="font-medium text-purple-800">דייר</span>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label className="text-sm font-medium text-gray-700">תאריך הצטרפות</Label>
                  <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg border">
                    <Calendar className="h-5 w-5 text-gray-500" />
                    <span className="font-medium">
                      {profile?.created_at ? formatDate(profile.created_at) : 'לא ידוע'}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {isEditing && (
              <div className="flex gap-2 pt-4 border-t">
                <Button 
                  onClick={handleProfileSave} 
                  disabled={updateProfileMutation.isPending}
                  className="bg-green-600 hover:bg-green-700 text-white"
                >
                  <Save className="h-4 w-4 ml-2" />
                  שמור שינויים
                </Button>
                <Button variant="outline" onClick={handleProfileCancel}>
                  ביטול
                </Button>
              </div>
            )}
            {/* Change Password Inline Link */}
            <div className="mt-6 text-sm text-right text-gray-600 flex items-center gap-2">
              <span>רוצה לשנות את הסיסמה שלך?</span>
              <Button 
                variant="link" 
                className="p-0 h-auto text-blue-600 text-sm font-semibold"
                onClick={() => window.location.href = '/tenant/change-password'}
              >
                שינוי סיסמה
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Change Password Card */}
      <Card className="bg-white shadow-sm border border-gray-100">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Lock className="h-5 w-5 text-blue-600" />
            שינוי סיסמה
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form className="space-y-4 max-w-md mx-auto" onSubmit={handleChangePassword} autoComplete="off">
            <div>
              <Label htmlFor="current-password">סיסמה נוכחית</Label>
              <Input
                id="current-password"
                type="password"
                value={currentPassword}
                onChange={e => setCurrentPassword(e.target.value)}
                autoComplete="current-password"
                required
              />
            </div>
            <div>
              <Label htmlFor="new-password">סיסמה חדשה</Label>
              <Input
                id="new-password"
                type="password"
                value={newPassword}
                onChange={e => setNewPassword(e.target.value)}
                autoComplete="new-password"
                required
              />
            </div>
            <div>
              <Label htmlFor="confirm-password">אימות סיסמה חדשה</Label>
              <Input
                id="confirm-password"
                type="password"
                value={confirmPassword}
                onChange={e => setConfirmPassword(e.target.value)}
                autoComplete="new-password"
                required
              />
            </div>
            <Button type="submit" className="w-full bg-blue-600 hover:bg-blue-700 text-white" disabled={isChangingPassword}>
              {isChangingPassword ? 'מעדכן...' : 'שנה סיסמה'}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
};

export default TenantSettingsPage;
