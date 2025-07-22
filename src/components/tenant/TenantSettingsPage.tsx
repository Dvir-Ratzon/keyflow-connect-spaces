import React, { useState, useEffect } from 'react';
import { useMutation, useQueryClient, useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { useUpdateEmail } from '@/hooks/useUpdateEmail';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Settings, Save, User, Mail, Phone, MapPin, Edit, Lock, Building, RefreshCw, AlertCircle } from 'lucide-react';
import { toast } from 'sonner';
import { useNavigate } from 'react-router-dom';
import { tenantLogger } from '@/utils/logger';

const TenantSettingsPage = () => {
  const { profile } = useAuth();
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const [isEditing, setIsEditing] = useState(false);

  // Always use the latest profile data for form initialization
  const [formData, setFormData] = useState({
    full_name: profile?.full_name || '',
    phone: profile?.phone || '',
    email: profile?.email || '',
  });

  // Track original data to detect changes
  const [originalData, setOriginalData] = useState({
    full_name: profile?.full_name || '',
    phone: profile?.phone || '',
    email: profile?.email || '',
  });

  // Email update hook with enhanced features
  const { 
    mutate: updateEmail, 
    isPending: isEmailPending, 
    canUpdateEmail,
    isValidating,
    validateEmailDebounced,
    validateEmailDetailed,
    areEmailsEqual,
    resendConfirmation,
    isResending,
    cancelPendingEmail,
    isCancelling,
    cleanup
  } = useUpdateEmail();

  // Email validation state for real-time feedback
  const [emailValidation, setEmailValidation] = useState<{
    isValid: boolean;
    error?: string;
    shouldUpdate: boolean;
  } | null>(null);

  // Fetch fresh profile data to ensure we have the latest information
  const { data: freshProfile, isLoading: profileLoading, refetch: refetchProfile } = useQuery({
    queryKey: ['fresh-profile', profile?.id],
    queryFn: async () => {
      if (!profile?.id) return null;
      tenantLogger.debug('Fetching fresh profile for user', { userId: profile.id });
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', profile.id)
        .single();
      if (error) {
        tenantLogger.error('Fresh profile fetch error', error);
        throw error;
      }
      tenantLogger.debug('Fresh profile data retrieved', { profileId: data?.id });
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
    mutationFn: async (data: { full_name: string; phone: string }) => {
      if (!profile?.id) throw new Error('No profile ID');
      tenantLogger.debug('Updating profile with data', { profileId: profile.id, data });
      
      // Update profile data (excluding email)
      const { error } = await supabase
        .from('profiles')
        .update(data)
        .eq('id', profile.id);
      if (error) {
        tenantLogger.error('Profile update error', error);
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
      
      toast.success('הפרופיל עודכן בהצלחה');
    },
    onError: (error) => {
      tenantLogger.error('Profile update mutation error', error);
      toast.error('שגיאה בעדכון הפרופיל');
    },
  });

  // Check if any data has changed
  const hasProfileChanges = () => {
    return (
      formData.full_name !== originalData.full_name ||
      formData.phone !== originalData.phone
    );
  };

  const hasEmailChanges = () => {
    return !areEmailsEqual(formData.email, originalData.email);
  };

  const hasAnyChanges = () => {
    return hasProfileChanges() || hasEmailChanges();
  };

  const handleProfileSave = async () => {
    tenantLogger.info('Save triggered', { 
      hasProfileChanges: hasProfileChanges(),
      hasEmailChanges: hasEmailChanges(),
      formData,
      originalData
    });
    
    const profileChanges = hasProfileChanges();
    const emailChanges = hasEmailChanges();

    // If no changes, show message and return
    if (!profileChanges && !emailChanges) {
      toast.info('לא בוצעו שינויים');
      setIsEditing(false);
      return;
    }

    try {
      // Handle email update first if there are email changes
      if (emailChanges) {
        const validation = validateEmailDetailed(formData.email, originalData.email);
        if (validation.isValid && validation.shouldUpdate) {
          tenantLogger.info('Updating email first');
          await new Promise<void>((resolve, reject) => {
            updateEmail(
              { email: formData.email, currentEmail: originalData.email },
              {
                onSuccess: () => {
                  tenantLogger.info('Email update completed successfully');
                  resolve();
                },
                onError: (error) => {
                  tenantLogger.error('Email update failed', error);
                  reject(error);
                }
              }
            );
          });
        } else {
          toast.warning(validation.error || 'האימייל אינו תקין לעדכון');
          return;
        }
      }

      // Handle profile update if there are profile changes
      if (profileChanges) {
        const updateData = {
          full_name: formData.full_name,
          phone: formData.phone
        };
        tenantLogger.info('Updating profile data', { updateData });
        updateProfileMutation.mutate(updateData);
      }

      setIsEditing(false);

    } catch (error) {
      tenantLogger.error('Save operation failed', error);
      // Error handling is done in the individual mutation handlers
    }
  };

  const handleProfileCancel = () => {
    setFormData({
      full_name: originalData.full_name,
      phone: originalData.phone,
      email: originalData.email,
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
      tenantLogger.debug('Fetching tenant projects for user', { userId: profile.id });
      const { data, error } = await supabase
        .from('project_tenants')
        .select(`
          unit_number,
          joined_at,
          project:project_id (
            id,
            name,
            address,
            description,
            status,
            profiles:contractor_id (
              full_name,
              company_name,
              company_logo_url
            )
          )
        `)
        .eq('tenant_id', profile.id);
      if (error) {
        tenantLogger.error('Projects fetch error', error);
        throw error;
      }
      return data?.map((pt: any) => ({
        ...pt.project,
        unit_number: pt.unit_number,
        joined_at: pt.joined_at,
        contractor: pt.project?.profiles
      })).filter(Boolean) || [];
    },
    enabled: !!profile?.id,
    staleTime: 0,
    refetchOnWindowFocus: true,
    refetchOnMount: true,
  });
  
  const projectName = tenantProjects[0]?.name || 'לא משויך';

  // Update form data when displayProfile changes
  useEffect(() => {
    if (displayProfile && !isEditing) {
      tenantLogger.debug('Updating form data with display profile', { profileId: displayProfile?.id });
      const newData = {
        full_name: displayProfile.full_name || '',
        phone: displayProfile.phone || '',
        email: displayProfile.email || '',
      };
      setFormData(newData);
      setOriginalData(newData);
      setEmailValidation(null); // Reset email validation
    }
  }, [displayProfile, isEditing]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      cleanup();
    };
  }, [cleanup]);

  // Handle email input changes with debounced validation
  const handleEmailChange = (newEmail: string) => {
    setFormData({ ...formData, email: newEmail });
    
    // Only validate if email has changed from original
    if (!areEmailsEqual(newEmail, originalData.email)) {
      validateEmailDebounced(newEmail, originalData.email, (result) => {
        setEmailValidation(result);
      });
    } else {
      setEmailValidation(null);
    }
  };

  // Manual refresh function
  const handleManualRefresh = async () => {
    tenantLogger.info('Manual refresh triggered');
    toast.info('מרענן נתונים...');
    try {
      await Promise.all([
        refetchProfile(),
        refetchProjects()
      ]);
      toast.success('הנתונים עודכנו בהצלחה');
    } catch (error) {
      tenantLogger.error('Manual refresh error', error);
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

  tenantLogger.debug('Rendering TenantSettingsPage', { 
    profileId: displayProfile?.id, 
    phone: displayProfile?.phone 
  });

  return (
    <div className="p-4 sm:p-6 max-w-7xl mx-auto space-y-6" dir="rtl">
      {/* Header */}
      <div className="bg-gradient-to-l from-indigo-50 to-purple-50 rounded-lg sm:rounded-xl p-3 sm:p-4 lg:p-6 border border-indigo-100">
        <div className="flex flex-col gap-3 sm:gap-4">
          <div className="text-center sm:text-right">
            <h1 className="text-xl sm:text-2xl lg:text-3xl font-bold text-gray-900 mb-1 sm:mb-2 flex items-center justify-center sm:justify-start gap-2 sm:gap-3">
              <Settings className="h-5 w-5 sm:h-6 sm:w-6 lg:h-8 lg:w-8 text-indigo-600 flex-shrink-0" />
              <span className="break-words">הגדרות מערכת</span>
            </h1>
            <p className="text-sm sm:text-base text-gray-600">נהל את הפרופיל שלך</p>
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-6">
        {/* Profile Information Card */}
        <Card className="bg-white shadow-sm border border-gray-100">
          <CardHeader>
            <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
              <CardTitle className="flex items-center gap-2">
                <User className="h-5 w-5" />
                פרטים אישיים
                {hasAnyChanges() && (
                  <div className="flex items-center gap-1 text-orange-600 text-sm">
                    <AlertCircle className="h-4 w-4" />
                    <span>יש שינויים שטרם נשמרו</span>
                  </div>
                )}
              </CardTitle>
              {!isEditing && (
                <Button 
                  onClick={() => setIsEditing(true)}
                  className="bg-purple-600 hover:bg-purple-700 text-white shadow-md hover:shadow-lg transition-all duration-200 w-full sm:w-auto"
                >
                  <Edit className="h-4 w-4 ml-2" />
                  ערוך פרטים
                </Button>
              )}
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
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
                    <User className="h-5 w-5 text-gray-500 flex-shrink-0" />
                    <span className="font-medium break-words">{displayProfile?.full_name || 'לא הוגדר'}</span>
                  </div>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="email" className="text-sm font-medium text-gray-700">אימייל</Label>
                {isEditing ? (
                  <div className="space-y-2">
                    <div className="relative">
                      <Input
                        id="email"
                        type="email"
                        value={formData.email}
                        onChange={(e) => handleEmailChange(e.target.value)}
                        className={`border-gray-300 focus:border-purple-500 focus:ring-purple-500 ${
                          emailValidation?.isValid === false ? 'border-red-300 focus:border-red-500' : ''
                        } ${
                          emailValidation?.isValid === true && emailValidation.shouldUpdate ? 'border-green-300 focus:border-green-500' : ''
                        }`}
                        placeholder="example@email.com"
                        dir="ltr"
                        disabled={isEmailPending}
                      />
                      {(isEmailPending || isValidating) && (
                        <div className="absolute left-3 top-1/2 transform -translate-y-1/2">
                          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-purple-600"></div>
                        </div>
                      )}
                    </div>
                    {emailValidation?.error && emailValidation.isValid === false && (
                      <div className="flex items-center gap-2 text-xs text-red-600 bg-red-50 p-2 rounded">
                        <AlertCircle className="h-4 w-4" />
                        <span>{emailValidation.error}</span>
                      </div>
                    )}
                    {emailValidation?.isValid === true && emailValidation.shouldUpdate && (
                      <div className="flex items-center gap-2 text-xs text-green-600 bg-green-50 p-2 rounded">
                        <div className="h-4 w-4 rounded-full bg-green-600 flex items-center justify-center">
                          <div className="h-2 w-2 bg-white rounded-full"></div>
                        </div>
                        <span>אימייל תקין - יעודכן בכל המערכות</span>
                      </div>
                    )}
                    {emailValidation?.isValid === true && !emailValidation.shouldUpdate && (
                      <div className="flex items-center gap-2 text-xs text-gray-600 bg-gray-50 p-2 rounded">
                        <div className="h-4 w-4 rounded-full bg-gray-400"></div>
                        <span>{emailValidation.error}</span>
                      </div>
                     )}
                   </div>
                 ) : (
                   <div className="space-y-3">
                     <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg border">
                       <Mail className="h-5 w-5 text-gray-500 flex-shrink-0" />
                       <span className="font-medium break-all text-sm sm:text-base">{displayProfile?.email}</span>
                     </div>
                     
                     {/* Pending email confirmation notice */}
                     {displayProfile?.email_pending && (
                       <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                         <div className="flex items-start gap-3">
                           <div className="flex-shrink-0">
                             <svg className="w-5 h-5 text-yellow-600 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                               <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                             </svg>
                           </div>
                           <div className="flex-1">
                             <h4 className="text-sm font-medium text-yellow-800 mb-1">
                               ממתין לאישור שינוי אימייל
                             </h4>
                             <p className="text-sm text-yellow-700 mb-3">
                               נשלח מייל אישור לכתובת: <strong>{displayProfile.email_pending}</strong>
                               <br />
                               יש לבדוק את תיבת הדואר ולאשר את השינוי כדי להשלים את עדכון האימייל.
                             </p>
                             <div className="flex gap-2">
                               <Button
                                 variant="outline"
                                 size="sm"
                                 onClick={() => resendConfirmation(displayProfile.email_pending!)}
                                 disabled={isResending}
                                 className="text-yellow-800 border-yellow-300 hover:bg-yellow-100"
                               >
                                 {isResending ? 'שולח...' : 'שלח מייל אישור מחדש'}
                               </Button>
                               <Button
                                 variant="outline"
                                 size="sm"
                                 onClick={() => cancelPendingEmail()}
                                 disabled={isCancelling}
                                 className="text-red-700 border-red-300 hover:bg-red-50"
                               >
                                 {isCancelling ? 'מבטל...' : 'בטל שינוי'}
                               </Button>
                             </div>
                           </div>
                         </div>
                       </div>
                     )}
                   </div>
                 )}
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
                    <Phone className="h-5 w-5 text-gray-500 flex-shrink-0" />
                    <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-3 min-w-0">
                      <span className="font-medium" dir="ltr">
                        {displayProfile?.phone || 'לא הוגדר'}
                      </span>
                      {!displayProfile?.phone && (
                        <span className="text-xs text-orange-600 font-medium">
                          נרשמת לאחרונה? נתונים נוספים יתעדכנו בקרוב
                        </span>
                      )}
                    </div>
                  </div>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="project_name" className="text-sm font-medium text-gray-700">פרויקט</Label>
                <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg border">
                  <Building className="h-5 w-5 text-gray-500 flex-shrink-0" />
                  <span className="font-medium break-words">{projectsLoading ? 'טוען...' : projectName}</span>
                </div>
              </div>
            </div>

            {isEditing && (
              <div className="flex flex-col sm:flex-row gap-2 pt-4 border-t">
                <Button 
                  onClick={handleProfileSave} 
                  disabled={updateProfileMutation.isPending || isEmailPending || (!hasAnyChanges())}
                  className="bg-green-600 hover:bg-green-700 text-white w-full sm:w-auto disabled:opacity-50"
                >
                  <Save className="h-4 w-4 ml-2" />
                  {(updateProfileMutation.isPending || isEmailPending) ? 'שומר...' : 'שמור שינויים'}
                </Button>
                <Button variant="outline" onClick={handleProfileCancel} className="w-full sm:w-auto">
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
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 p-4 bg-blue-50 rounded-lg border border-blue-200">
              <div className="min-w-0">
                <h3 className="text-lg font-semibold text-blue-900 mb-1">אימות סיסמה נוכחית</h3>
                <p className="text-sm text-blue-700">שנה את הסיסמה שלך לחשבון המערכת</p>
              </div>
              <Button 
                onClick={handleChangePassword}
                className="bg-blue-600 hover:bg-blue-700 text-white w-full sm:w-auto flex-shrink-0"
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
