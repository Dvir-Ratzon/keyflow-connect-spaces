
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { MessageCircle, Building2, Calendar, Users, User, Eye, Trash2, Paperclip, RefreshCw } from 'lucide-react';
import { formatDate } from '@/lib/serviceRequestUtils';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import MessagesListEmpty from './MessagesListEmpty';

interface Announcement {
  id: string;
  title: string;
  content: string;
  project_id: string;
  contractor_id: string;
  target_tenant_id: string | null;
  created_at: string;
  updated_at: string;
  projects?: {
    id: string;
    name: string;
  };
  target_tenant?: {
    id: string;
    full_name: string;
  } | null;
}

interface MessagesListProps {
  announcements: Announcement[];
  searchTerm: string;
  selectedProject: string;
  onViewAnnouncement: (announcement: Announcement) => void;
  onDeleteAnnouncement: (announcement: Announcement) => void;
  onRefresh?: () => void;
}

const MessagesList = ({
  announcements,
  searchTerm,
  selectedProject,
  onViewAnnouncement,
  onDeleteAnnouncement,
  onRefresh
}: MessagesListProps) => {
  // שאילתא משופרת לספירת קבצים עם רענון אוטומטי
  const { data: fileCounts = {}, refetch: refetchFileCounts } = useQuery({
    queryKey: ['announcement-file-counts', announcements.map(a => a.id)],
    queryFn: async () => {
      if (announcements.length === 0) return {};

      const announcementIds = announcements.map(a => a.id);
      const { data, error } = await supabase
        .from('announcement_files')
        .select('announcement_id')
        .in('announcement_id', announcementIds);

      if (error) {
        console.error('Error fetching file counts:', error);
        return {};
      }

      const counts: Record<string, number> = {};
      data?.forEach(file => {
        counts[file.announcement_id] = (counts[file.announcement_id] || 0) + 1;
      });

      return counts;
    },
    enabled: announcements.length > 0,
    staleTime: 5000,
    refetchInterval: 10000,
  });

  const handleRefresh = () => {
    console.log('🔄 Manual refresh triggered from MessagesList');
    refetchFileCounts();
    if (onRefresh) {
      onRefresh();
    }
  };

  const renderRecipientInfo = (announcement: Announcement) => {
    console.log(`🎯 Rendering recipient info for announcement "${announcement.title}":`, {
      target_tenant_id: announcement.target_tenant_id,
      target_tenant: announcement.target_tenant,
      has_target_tenant: !!announcement.target_tenant
    });

    if (announcement.target_tenant_id && announcement.target_tenant) {
      console.log(`👤 Showing specific tenant: ${announcement.target_tenant.full_name}`);
      return (
        <>
          <User className="h-4 w-4" />
          <span>נשלח ל{announcement.target_tenant.full_name}</span>
        </>
      );
    } else if (announcement.target_tenant_id && !announcement.target_tenant) {
      console.log(`⚠️ Has target_tenant_id but no tenant data loaded`);
      return (
        <>
          <User className="h-4 w-4" />
          <span>נשלח לדייר ספציפי (טוען...)</span>
        </>
      );
    } else {
      console.log(`👥 Showing all tenants`);
      return (
        <>
          <Users className="h-4 w-4" />
          <span>נשלח לכל הדיירים</span>
        </>
      );
    }
  };

  return (
    <Card className="shadow-lg border-gray-200">
      <CardHeader className="bg-gradient-to-l from-blue-50 to-indigo-50 border-b border-gray-200">
        <CardTitle className="text-xl font-bold text-gray-900 text-right flex items-center justify-between">
          <div className="flex items-center gap-2">
            <MessageCircle className="w-5 h-5 text-blue-600" />
            הודעות ({announcements.length})
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={handleRefresh}
            className="h-8 w-8 p-0"
            title="רענן רשימת הודעות וקבצים"
          >
            <RefreshCw className="h-4 w-4" />
          </Button>
        </CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        {announcements.length === 0 ? (
          <MessagesListEmpty searchTerm={searchTerm} selectedProject={selectedProject} />
        ) : (
          <div className="divide-y divide-gray-100">
            {announcements.map((announcement) => {
              const fileCount = fileCounts[announcement.id] || 0;
              
              return (
                <div key={announcement.id} className="p-6 hover:bg-gray-50 transition-colors">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">
                        <Building2 className="w-3 h-3 ml-1" />
                        {announcement.projects?.name}
                      </Badge>
                      {fileCount > 0 && (
                        <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
                          <Paperclip className="w-3 h-3 ml-1" />
                          {fileCount} קבצים
                        </Badge>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      <Button 
                        size="sm" 
                        variant="outline" 
                        className="gap-1"
                        onClick={() => onViewAnnouncement(announcement)}
                      >
                        <Eye className="h-3 w-3" />
                        צפייה
                      </Button>
                      <Button 
                        size="sm" 
                        variant="outline" 
                        className="gap-1 text-red-600 hover:text-red-700"
                        onClick={() => onDeleteAnnouncement(announcement)}
                      >
                        <Trash2 className="h-3 w-3" />
                        מחיקה
                      </Button>
                    </div>
                  </div>
                  <h4 className="font-semibold text-gray-900 text-right text-lg mb-2">{announcement.title}</h4>
                  <p className="text-gray-600 text-right mb-3 line-clamp-2">{announcement.content}</p>
                  <div className="flex items-center justify-between text-sm text-gray-500">
                    <div className="flex items-center gap-4">
                      <div className="flex items-center gap-1">
                        <Calendar className="h-4 w-4" />
                        {formatDate(announcement.created_at)}
                      </div>
                    </div>
                    <div className="flex items-center gap-1">
                      {renderRecipientInfo(announcement)}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default MessagesList;
