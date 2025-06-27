
import React, { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { User, Mail, Phone, MapPin, Save } from 'lucide-react';
import { toast } from 'sonner';

const TenantProfilePage = () => {
  const { profile } = useAuth();
  const queryClient = useQueryClient();
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    full_name: profile?.full_name || '',
    phone: profile?.phone || '',
    company_address: profile?.company_address || '',
  });

  const updateMutation = useMutation({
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

  const handleSave = () => {
    updateMutation.mutate(formData);
  };

  const handleCancel = () => {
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

  return (
    <div className="p-8" dir="rtl">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">פרופיל אישי</h1>
        <p className="text-gray-600">נהל את הפרטים האישיים שלך</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Profile Picture Card */}
        <Card>
          <CardHeader>
            <CardTitle>תמונת פרופיל</CardTitle>
          </CardHeader>
          <CardContent className="text-center">
            <Avatar className="h-24 w-24 mx-auto mb-4">
              <AvatarFallback className="bg-blue-600 text-white text-2xl">
                {profile?.full_name ? getInitials(profile.full_name) : 'ד'}
              </AvatarFallback>
            </Avatar>
            <p className="text-sm text-gray-600 mb-4">העלה או שנה את תמונת הפרופיל שלך</p>
            <Button variant="outline" size="sm">
              <User className="h-4 w-4 ml-2" />
              שנה תמונה
            </Button>
          </CardContent>
        </Card>

        {/* Profile Information Card */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <div className="flex justify-between items-center">
              <CardTitle>פרטים אישיים</CardTitle>
              {!isEditing ? (
                <Button onClick={() => setIsEditing(true)}>
                  ערוך פרטים
                </Button>
              ) : (
                <div className="flex gap-2">
                  <Button onClick={handleSave} disabled={updateMutation.isPending}>
                    <Save className="h-4 w-4 ml-2" />
                    שמור
                  </Button>
                  <Button variant="outline" onClick={handleCancel}>
                    ביטול
                  </Button>
                </div>
              )}
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="full_name">שם מלא</Label>
              {isEditing ? (
                <Input
                  id="full_name"
                  value={formData.full_name}
                  onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
                />
              ) : (
                <div className="flex items-center gap-2 p-2 bg-gray-50 rounded">
                  <User className="h-4 w-4 text-gray-500" />
                  <span>{profile?.full_name || 'לא הוגדר'}</span>
                </div>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="email">אימייל</Label>
              <div className="flex items-center gap-2 p-2 bg-gray-50 rounded">
                <Mail className="h-4 w-4 text-gray-500" />
                <span>{profile?.email}</span>
              </div>
              <p className="text-xs text-gray-500">לא ניתן לשנות את כתובת האימייל</p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="phone">טלפון</Label>
              {isEditing ? (
                <Input
                  id="phone"
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                />
              ) : (
                <div className="flex items-center gap-2 p-2 bg-gray-50 rounded">
                  <Phone className="h-4 w-4 text-gray-500" />
                  <span>{profile?.phone || 'לא הוגדר'}</span>
                </div>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="company_address">כתובת</Label>
              {isEditing ? (
                <Input
                  id="company_address"
                  value={formData.company_address}
                  onChange={(e) => setFormData({ ...formData, company_address: e.target.value })}
                />
              ) : (
                <div className="flex items-center gap-2 p-2 bg-gray-50 rounded">
                  <MapPin className="h-4 w-4 text-gray-500" />
                  <span>{profile?.company_address || 'לא הוגדר'}</span>
                </div>
              )}
            </div>

            <div className="space-y-2">
              <Label>תפקיד</Label>
              <div className="flex items-center gap-2 p-2 bg-gray-50 rounded">
                <User className="h-4 w-4 text-gray-500" />
                <span>דייר</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default TenantProfilePage;
