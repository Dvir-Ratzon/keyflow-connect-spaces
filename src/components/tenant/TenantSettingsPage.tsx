import React, { useState, useEffect } from 'react';
import { useMutation, useQueryClient, useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Settings, Save, User, Mail, Phone, MapPin, Edit, Calendar, Shield, Lock, Building, RefreshCw } from 'lucide-react';
import { toast } from 'sonner';
import { useNavigate } from 'react-router-dom';

const TenantSettingsPage = () => {
  const { profile } = useAuth();
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const [isEditing, setIsEditing] = useState(false);

  // Always use the latest profile data for form initialization
  const [formData, setFormData] = useState({
    full_name: profile?.full_name || '',
    phone: profile?.phone || '',
  });

  // Fetch fresh profile data to ensure we have the latest information
  const { data: freshProfile, isLoading: profileLoading, refetch: refetchProfile } = useQuery({
    queryKey: ['fresh-profile', profile?.id],
    queryFn: async () => {
      if (!profile?.id) return null;
      console.log('Fetching fresh profile for user:', profile.id);
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', profile.id)
        .single();
      if (error) {
        console.error('Fresh profile fetch error:', error);
        throw error;
      }
      console.log('Fresh profile data:', data);
      return data;
    },
    enabled: !!profile?.id,
    staleTime: 0, // Always fetch fresh data
    gcTime: 0, // Don't cache
    refetchOnWindowFocus: true,
    refetchOnMount: true,
  });

  // Use fresh profile data if available, fallback to auth profile
  const displayProfile = freshProfile || profile;

  const updateProfileMutation = useMutation({
    mutationFn: async (data: typeof formData) => {
      if (!profile?.id) throw new Error('No profile ID');
      console.log('Updating profile with data:', data);
      const { error } = await supabase
        .from('profiles')
        .update(data)
        .eq('id', profile.id);
      if (error) {
        console.error('Profile update error:', error);
        throw error;
      }
    },
    onSuccess: () => {
      // Invalidate all relevant queries to refresh data
      queryClient.invalidateQueries({ queryKey: ['profile'] });
      queryClient.invalidateQueries({ queryKey: ['fresh-profile'] });
      queryClient.invalidateQueries({ queryKey: ['tenant-projects', profile?.id] });
      queryClient.invalidateQueries({ queryKey: ['auth'] });
      
      // רענון מיידי של הנתונים
      refetchProfile();
      refetchProjects();
      
      setIsEditing(false);
      toast.success('הפרופיל עודכן בהצלחה');
    },
    onError: (error) => {
      console.error('Profile update mutation error:', error);
      toast.error('שגיאה בעדכון הפרופיל');
    },
  });

  const handleProfileSave = () => {
    console.log('Saving profile with form data:', formData);
    updateProfileMutation.mutate(formData);
  };

  const handleProfileCancel = () => {
    setFormData({
      full_name: displayProfile?.full_name || '',
      phone: displayProfile?.phone || '',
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

  const handleChangePassword = () => {
    navigate('/tenant/change-password');
  };

  // Fetch tenant's project with refetch capability
  const { data: tenantProjects = [], isLoading: projectsLoading, refetch: refetchProjects } = useQuery({
    queryKey: ['tenant-projects', profile?.id],
    queryFn: async () => {
      if (!profile?.id) return [];
      console.log('Fetching tenant projects for user:', profile.id);
      const { data, error } = await supabase
        .from('project_tenants')
        .select(`project:project_id (id, name)`)
        .eq('tenant_id', profile.id);
      if (error) {
        console.error('Projects fetch error:', error);
        throw error;
      }
      console.log('Tenant projects data:', data);
      return data || [];
    },
    enabled: !!profile?.id,
    staleTime: 0,
    refetchOnWindowFocus: true,
    refetchOnMount: true,
  });
  
  const projectName = tenantProjects[0]?.project?.name || 'לא משויך';

  // Update form data when displayProfile changes
  useEffect(() => {
    if (displayProfile && !isEditing) {
      console.log('Updating form data with display profile:', displayProfile);
      setFormData({
        full_name: displayProfile.full_name || '',
        phone: displayProfile.phone || '',
      });
    }
  }, [displayProfile, isEditing]);

  // Manual refresh function
  const handleManualRefresh = async () => {
    console.log('Manual refresh triggered');
    toast.info('מרענן נתונים...');
    try {
      await Promise.all([
        refetchProfile(),
        refetchProjects()
      ]);
      toast.success('הנתונים עודכנו בהצלחה');
    } catch (error) {
      console.error('Manual refresh error:', error);
      toast.error('שגיאה ברענון הנתונים');
    }
  };

  // Show loading while fetching fresh data
  if (profileLoading && !displayProfile) {
    return (
      <div className="p-6 max-w-7xl mx-auto space-y-6" dir="rtl">
        <div className="bg-gradient-to-l from-indigo-50 to-purple-50 rounded-xl p-6 border border-indigo-100">
          <div className="flex items-center justify-center">
            <div className="text-lg">טוען נתונים...</div>
          </div>
        </div>
      </div>
    );
  }

  console.log('Rendering with display profile:', displayProfile);
  console.log('Phone value:', displayProfile?.phone);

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
          <Button 
            onClick={handleManualRefresh}
            variant="outline"
            className="gap-2"
          >
            <RefreshCw className="h-4 w-4" />
            רענן נתונים
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        {/* Profile Information Card */}
        <Card className="bg-white shadow-sm border border-gray-100 w-full">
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
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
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
                    <span className="font-medium">{displayProfile?.full_name || 'לא הוגדר'}</span>
                  </div>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="email" className="text-sm font-medium text-gray-700">אימייל</Label>
                <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg border">
                  <Mail className="h-5 w-5 text-gray-500" />
                  <span className="font-medium">{displayProfile?.email}</span>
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
                    dir="ltr"
                  />
                ) : (
                  <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg border">
                    <Phone className="h-5 w-5 text-gray-500" />
                    <span className="font-medium" dir="ltr">
                      {displayProfile?.phone || 'לא הוגדר'}
                    </span>
                    {!displayProfile?.phone && (
                      <Button
                        onClick={handleManualRefresh}
                        variant="ghost"
                        size="sm"
                        className="text-xs text-orange-600 hover:text-orange-700"
                      >
                        רענן
                      </Button>
                    )}
                  </div>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="project_name" className="text-sm font-medium text-gray-700">פרויקט</Label>
                <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg border">
                  <Building className="h-5 w-5 text-gray-500" />
                  <span className="font-medium">{projectsLoading ? 'טוען...' : projectName}</span>
                  {projectName === 'לא משויך' && (
                    <Button
                      onClick={handleManualRefresh}
                      variant="ghost"
                      size="sm"
                      className="text-xs text-orange-600 hover:text-orange-700"
                    >
                      רענן
                    </Button>
                  )}
                </div>
              </div>
            </div>

            <div className="border-t pt-6">
              <h4 className="text-lg font-semibold mb-4 flex items-center gap-2">
                <Shield className="h-5 w-5 text-purple-600" />
                מידע נוסף
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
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
                      {displayProfile?.created_at ? formatDate(displayProfile.created_at) : 'לא ידוע'}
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
          </CardContent>
        </Card>

        {/* Password Change Section */}
        <Card className="bg-white shadow-sm border border-gray-100 w-full">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Lock className="h-5 w-5 text-blue-600" />
              שינוי סיסמה
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between p-4 bg-blue-50 rounded-lg border border-blue-200">
              <div>
                <h3 className="text-lg font-semibold text-blue-900 mb-1">אימות סיסמה נוכחית</h3>
                <p className="text-sm text-blue-700">שנה את הסיסמה שלך לחשבון המערכת</p>
              </div>
              <Button 
                onClick={handleChangePassword}
                className="bg-blue-600 hover:bg-blue-700 text-white"
              >
                <Lock className="h-4 w-4 ml-2" />
                שנה סיסמה
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default TenantSettingsPage;
