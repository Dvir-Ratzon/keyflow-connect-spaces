
import { useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { User } from 'lucide-react';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';

interface ExtendedProfile {
  id: string;
  email: string;
  full_name: string;
  phone?: string;
  role: 'admin' | 'contractor' | 'tenant';
  company_name?: string;
  created_at: string;
  updated_at: string;
}

export const ProfileSection = () => {
  const { profile } = useAuth();
  const extendedProfile = profile as ExtendedProfile;
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    full_name: extendedProfile?.full_name || '',
    email: extendedProfile?.email || '',
    phone: extendedProfile?.phone || '',
    company_name: extendedProfile?.company_name || '',
  });

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!extendedProfile?.id) return;

    setLoading(true);
    try {
      const { error } = await supabase
        .from('profiles')
        .update({
          full_name: formData.full_name,
          phone: formData.phone,
          company_name: formData.company_name,
        })
        .eq('id', extendedProfile.id);

      if (error) throw error;

      toast.success('הפרופיל עודכן בהצלחה');
    } catch (error) {
      console.error('Error updating profile:', error);
      toast.error('שגיאה בעדכון הפרופיל');
    } finally {
      setLoading(false);
    }
  };

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map(n => n[0])
      .join('')
      .toUpperCase();
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-4">
          <Avatar className="h-16 w-16">
            <AvatarFallback className="bg-blue-600 text-white text-lg">
              {extendedProfile?.full_name ? getInitials(extendedProfile.full_name) : 'U'}
            </AvatarFallback>
          </Avatar>
          <div>
            <CardTitle className="flex items-center gap-2">
              <User className="h-5 w-5" />
              פרופיל אישי
            </CardTitle>
            <CardDescription>עדכן את הפרטים האישיים שלך</CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleUpdateProfile} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="full_name">שם מלא</Label>
              <Input
                id="full_name"
                value={formData.full_name}
                onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
                placeholder="הזן שם מלא"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="email">אימייל</Label>
              <Input
                id="email"
                type="email"
                value={formData.email}
                disabled
                className="bg-gray-50"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="phone">טלפון</Label>
              <Input
                id="phone"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                placeholder="הזן מספר טלפון"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="company_name">שם החברה</Label>
              <Input
                id="company_name"
                value={formData.company_name}
                onChange={(e) => setFormData({ ...formData, company_name: e.target.value })}
                placeholder="הזן שם החברה"
              />
            </div>
          </div>
          <Button type="submit" disabled={loading} className="w-full md:w-auto">
            {loading ? 'שומר...' : 'שמור שינויים'}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
};
