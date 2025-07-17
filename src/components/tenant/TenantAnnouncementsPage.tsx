import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Bell, Calendar, Search, Filter, MessageSquare, Building, User, RefreshCw } from 'lucide-react';
import { useTenantAnnouncementsNew } from '@/hooks/useTenantAnnouncementsNew';
import { useDebouncedAnnouncementFilters } from '@/hooks/useDebouncedAnnouncementFilters';
import { TenantAnnouncementCard } from '@/components/tenant/TenantAnnouncementCard';
import { AnnouncementListSkeleton } from '@/components/ui/AnnouncementSkeleton';
import { useQueryClient } from '@tanstack/react-query';
import { useAuth } from '@/hooks/useAuth';

const TenantAnnouncementsPage = () => {
  const { announcements, stats, isLoading, error } = useTenantAnnouncementsNew();
  const { profile } = useAuth();
  const queryClient = useQueryClient();
  const {
    searchTerm,
    setSearchTerm,
    typeFilter,
    setTypeFilter,
    filteredAnnouncements
  } = useDebouncedAnnouncementFilters(announcements);

  const handleRefresh = () => {
    queryClient.invalidateQueries({ queryKey: ['tenant-announcements-new', profile?.id] });
  };

  if (error) {
    return (
      <div className="p-6 max-w-7xl mx-auto" dir="rtl">
        <Card className="bg-white shadow-sm border border-red-200">
          <CardContent className="p-12 text-center">
            <div className="text-red-600 mb-4">שגיאה בטעינת ההודעות</div>
            <p className="text-gray-600">אנא נסה לרענן את הדף</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6" dir="rtl">
      {/* Header */}
      <div className="bg-gradient-to-l from-green-50 to-emerald-50 rounded-xl p-6 border border-green-100">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div className="w-full lg:w-auto">
            <h1 className="text-3xl font-bold text-gray-900 mb-2 flex items-center gap-3 text-center lg:text-right justify-center lg:justify-end">
              <MessageSquare className="h-8 w-8 text-green-600" />
              הודעות והכרזות
            </h1>
            <p className="text-gray-600 text-center lg:text-right">הודעות והכרזות מהקבלן שלך</p>
          </div>
          <Button
            onClick={handleRefresh}
            disabled={isLoading}
            variant="outline"
            className="flex items-center gap-2"
          >
            <RefreshCw className={`h-4 w-4 ${isLoading ? 'animate-spin' : ''}`} />
            רענן הודעות
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      {!isLoading && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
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
                  <p className="text-sm font-medium text-gray-600">הודעות פרטיות</p>
                  <p className="text-2xl font-bold text-purple-600">{stats.personal}</p>
                </div>
                <div className="h-10 w-10 bg-purple-100 rounded-lg flex items-center justify-center">
                  <User className="h-5 w-5 text-purple-600" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Filters */}
      <Card className="bg-white shadow-sm border border-gray-100">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Filter className="h-5 w-5" />
            סינון וחיפוש
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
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
              <SelectTrigger className="text-right" dir="rtl">
                <SelectValue placeholder="סוג הודעה" />
              </SelectTrigger>
              <SelectContent dir="rtl" className="text-right">
                <SelectItem value="all">כל ההודעות</SelectItem>
                <SelectItem value="personal">הודעות פרטיות</SelectItem>
                <SelectItem value="general">הודעות כלליות</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Announcements List */}
      {isLoading ? (
        <AnnouncementListSkeleton />
      ) : filteredAnnouncements.length === 0 ? (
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
        <div className="space-y-4">
          {filteredAnnouncements.map((announcement) => {
            // Debug: Log announcements with files
            if ((announcement as any).announcement_files && (announcement as any).announcement_files.length > 0) {
              console.log('🔍 [PAGE] Rendering announcement with files:', {
                id: announcement.id,
                title: announcement.title,
                fileCount: (announcement as any).announcement_files.length,
                files: (announcement as any).announcement_files
              });
            }
            
            return (
              <TenantAnnouncementCard key={announcement.id} announcement={announcement as any} />
            );
          })}
        </div>
      )}
    </div>
  );
};

export default TenantAnnouncementsPage;