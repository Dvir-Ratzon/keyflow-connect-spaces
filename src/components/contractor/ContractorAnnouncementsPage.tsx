
import { useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Plus, MessageSquare, Calendar, Users } from 'lucide-react';
import { Database } from '@/integrations/supabase/types';
import CreateAnnouncementDialog from '@/components/dialogs/CreateAnnouncementDialog';
import { Spinner } from '@/components/ui/spinner';

type Project = Database['public']['Tables']['projects']['Row'];
type Announcement = Database['public']['Tables']['announcements']['Row'] & {
  project: {
    name: string;
  };
};

const ContractorAnnouncementsPage = () => {
  const { profile } = useAuth();
  const queryClient = useQueryClient();
  const [showCreateAnnouncement, setShowCreateAnnouncement] = useState(false);

  const { data: projects = [], isLoading: projectsLoading } = useQuery({
    queryKey: ["contractor-projects", profile?.id],
    queryFn: async (): Promise<Project[]> => {
      if (!profile?.id) return [];
      
      const { data: projects, error: projectsError } = await supabase
        .from("projects")
        .select("*")
        .eq("contractor_id", profile.id)
        .order('created_at', { ascending: false });
        
      if (projectsError) {
        console.error('Error fetching projects:', projectsError);
        throw projectsError;
      }
      
      return projects || [];
    },
    enabled: !!profile?.id && profile.role === 'contractor',
  });

  const { data: announcements = [], isLoading: announcementsLoading } = useQuery({
    queryKey: ["contractor-announcements", profile?.id],
    queryFn: async (): Promise<Announcement[]> => {
      if (!profile?.id) return [];

      const { data, error } = await supabase
        .from("announcements")
        .select(`
          *,
          project:projects(name)
        `)
        .eq("contractor_id", profile.id)
        .order("created_at", { ascending: false });

      if (error) {
        console.error("Error fetching announcements:", error);
        throw error;
      }

      return data || [];
    },
    enabled: !!profile?.id && profile.role === 'contractor',
  });

  const handleAnnouncementCreated = () => {
    queryClient.invalidateQueries({ queryKey: ["contractor-announcements"] });
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return new Intl.DateTimeFormat("he-IL", {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit"
    }).format(date);
  };

  const isLoading = projectsLoading || announcementsLoading;

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <Spinner />
      </div>
    );
  }

  return (
    <div className="space-y-6" dir="rtl">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">הודעות כלליות</h1>
          <p className="text-gray-600 mt-2">שלח הודעות לדיירים בפרויקטים שלך</p>
        </div>
        <Button 
          onClick={() => setShowCreateAnnouncement(true)}
          disabled={projects.length === 0}
        >
          <Plus className="ml-2 h-4 w-4" />
          הודעה חדשה
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">סה"כ הודעות</CardTitle>
            <MessageSquare className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{announcements.length}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">פרויקטים פעילים</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{projects.length}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">השבוע</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {announcements.filter(a => {
                const weekAgo = new Date();
                weekAgo.setDate(weekAgo.getDate() - 7);
                return new Date(a.created_at) > weekAgo;
              }).length}
            </div>
          </CardContent>
        </Card>
      </div>

      {announcements.length === 0 ? (
        <Card className="text-center py-12">
          <CardContent>
            <MessageSquare className="mx-auto h-12 w-12 text-gray-400 mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">אין הודעות</h3>
            <p className="text-gray-500 mb-6">התחל על ידי שליחת ההודעה הראשונה שלך</p>
            <Button 
              onClick={() => setShowCreateAnnouncement(true)}
              disabled={projects.length === 0}
            >
              <Plus className="ml-2 h-4 w-4" />
              הודעה חדשה
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {announcements.map((announcement) => (
            <Card key={announcement.id} className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg">{announcement.title}</CardTitle>
                  <div className="flex items-center gap-2">
                    <Badge variant="secondary">{announcement.project?.name}</Badge>
                    <div className="flex items-center gap-1 text-sm text-muted-foreground">
                      <Calendar className="h-3 w-3" />
                      <span>{formatDate(announcement.created_at)}</span>
                    </div>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-gray-700 whitespace-pre-wrap">{announcement.content}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <CreateAnnouncementDialog
        open={showCreateAnnouncement}
        onOpenChange={setShowCreateAnnouncement}
        projects={projects}
        onAnnouncementCreated={handleAnnouncementCreated}
      />
    </div>
  );
};

export default ContractorAnnouncementsPage;
