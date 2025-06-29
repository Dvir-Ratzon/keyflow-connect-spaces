import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Bell, Calendar, Search, Filter, MessageSquare, Building, User } from 'lucide-react';
import { Spinner } from '@/components/ui/spinner';
import { formatDateTime } from '@/lib/serviceRequestUtils';

const TenantAnnouncementsPage = () => {
  const { profile } = useAuth();
  const [searchTerm, setSearchTerm] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');

  // Get tenant's projects first
  const { data: tenantProjects = [] } = useQuery({
    queryKey: ['tenant-projects', profile?.id],
    queryFn: async () => {
      if (!profile?.id) return [];

      const { data, error } = await supabase
        .from('project_tenants')
        .select('project_id')
        .eq('tenant_id', profile.id);

      if (error) throw error;
      return data?.map(pt => pt.project_id) || [];
    },
    enabled: !!profile?.id,
  });

  // Get announcements
  const { data: announcements = [], isLoading } = useQuery({
    queryKey: ['tenant-announcements', profile?.id, tenantProjects],
    queryFn: async () => {
      if (!profile?.id || tenantProjects.length === 0) return [];

      const { data, error } = await supabase
        .from('announcements')
        .select(`
          *,
          project:project_id (
            name
          )
        `)
        .in('project_id', tenantProjects)
        .or(`target_tenant_id.is.null,target_tenant_id.eq.${profile.id}`)
        .order('created_at', { ascending: false });

      if (error) throw error;
      return data || [];
    },
    enabled: !!profile?.id && tenantProjects.length > 0,
  });

  // Filter announcements
  const filteredAnnouncements = announcements.filter(announcement => {
    const matchesSearch = announcement.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         announcement.content.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = typeFilter === 'all' || 
                       (typeFilter === 'personal' && announcement.target_tenant_id) ||
                       (typeFilter === 'general' && !announcement.target_tenant_id);
    
    return matchesSearch && matchesType;
  });

  // Calculate statistics
  const stats = {
    total: announcements.length,
    personal: announcements.filter(a => a.target_tenant_id).length,
    general: announcements.filter(a => !a.target_tenant_id).length,
    today: announcements.filter(a => {
      const today = new Date().toDateString();
      const announcementDate = new Date(a.created_at).toDateString();
      return today === announcementDate;
    }).length
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 p-6" dir="rtl">
        <div className="flex justify-center items-center h-40">
          <Spinner />
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6" dir="rtl">
      {/* Header */}
      <div className="bg-gradient-to-l from-green-50 to-emerald-50 rounded-xl p-6 border border-green-100">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2 flex items-center gap-3">
              <MessageSquare className="h-8 w-8 text-green-600" />
              הודעות והכרזות
            </h1>
            <p className="text-gray-600">הודעות והכרזות מהקבלן שלך</p>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="bg-white shadow-sm border border-gray-100">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">סה"כ הודעות</p>
                <p className="text-2xl font-bold text-gray-900">{stats.total}</p>
              </div>
              <div className="h-10 w-10 bg-blue-100 rounded-lg flex items-center justify-center">
                <MessageSquare className="h-5 w-5 text-blue-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-white shadow-sm border border-gray-100">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">הודעות פרטיות</p>
                <p className="text-2xl font-bold text-purple-600">{stats.personal}</p>
              </div>
              <div className="h-10 w-10 bg-purple-100 rounded-lg flex items-center justify-center">
                <User className="h-5 w-5 text-purple-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-white shadow-sm border border-gray-100">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">הודעות כלליות</p>
                <p className="text-2xl font-bold text-green-600">{stats.general}</p>
              </div>
              <div className="h-10 w-10 bg-green-100 rounded-lg flex items-center justify-center">
                <Building className="h-5 w-5 text-green-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-white shadow-sm border border-gray-100">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">היום</p>
                <p className="text-2xl font-bold text-orange-600">{stats.today}</p>
              </div>
              <div className="h-10 w-10 bg-orange-100 rounded-lg flex items-center justify-center">
                <Bell className="h-5 w-5 text-orange-600" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card className="bg-white shadow-sm border border-gray-100">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Filter className="h-5 w-5" />
            סינון וחיפוש
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="relative">
              <Search className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
              <Input
                placeholder="חיפוש בהודעות..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pr-10"
              />
            </div>
            
            <Select value={typeFilter} onValueChange={setTypeFilter}>
              <SelectTrigger>
                <SelectValue placeholder="סוג הודעה" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">כל ההודעות</SelectItem>
                <SelectItem value="personal">הודעות פרטיות</SelectItem>
                <SelectItem value="general">הודעות כלליות</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Announcements List */}
      <div className="space-y-4">
        {filteredAnnouncements.length === 0 ? (
          <Card className="bg-white shadow-sm border border-gray-100">
            <CardContent className="p-12 text-center">
              <Bell className="h-16 w-16 mx-auto text-gray-400 mb-4" />
              <h3 className="text-xl font-semibold mb-2">
                {announcements.length === 0 ? 'אין הודעות חדשות' : 'לא נמצאו הודעות מתאימות'}
              </h3>
              <p className="text-gray-600">
                {announcements.length === 0 
                  ? 'כל ההודעות מהקבלן יופיעו כאן' 
                  : 'נסה לשנות את פרמטרי החיפוש'
                }
              </p>
            </CardContent>
          </Card>
        ) : (
          filteredAnnouncements.map((announcement) => (
            <Card key={announcement.id} className="bg-white shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
              <CardHeader>
                <div className="flex justify-between items-start">
                  <div className="text-right">
                    <CardTitle className="text-xl">{announcement.title}</CardTitle>
                    <div className="flex items-center gap-2 text-sm text-gray-600 mt-1">
                      <Building className="h-4 w-4" />
                      <span>{announcement.project?.name}</span>
                    </div>
                  </div>
                  <Badge variant="outline" className={
                    announcement.target_tenant_id 
                      ? 'bg-purple-100 text-purple-800 border-purple-200' 
                      : 'bg-green-100 text-green-800 border-green-200'
                  }>
                    {announcement.target_tenant_id ? 'פרטי' : 'כללי'}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent>
                <div className="bg-gray-50 rounded-lg p-4 mb-4">
                  <p className="text-gray-700 whitespace-pre-wrap leading-relaxed">{announcement.content}</p>
                </div>
                <div className="flex items-center gap-2 text-sm text-gray-500">
                  <Calendar className="h-4 w-4" />
                  <span>{formatDateTime(announcement.created_at)}</span>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
};

export default TenantAnnouncementsPage;
