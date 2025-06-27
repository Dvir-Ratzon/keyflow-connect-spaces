import React, { useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Plus, Search, Send, Users, Eye, Trash2, MessageCircle, Calendar, Building2 } from 'lucide-react';
import { LoadingOverlay } from '@/components/ui/loading-overlay';
import { formatDate } from '@/lib/serviceRequestUtils';
import { useNavigate } from 'react-router-dom';
import CreateAnnouncementDialog from '@/components/dialogs/CreateAnnouncementDialog';

interface Announcement {
  id: string;
  title: string;
  content: string;
  project_id: string;
  contractor_id: string;
  created_at: string;
  updated_at: string;
  projects?: {
    id: string;
    name: string;
  };
  _count?: {
    read_receipts: number;
  };
}

const ContractorMessagesPage: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedProject, setSelectedProject] = useState<string>('all');
  const [showCreateDialog, setShowCreateDialog] = useState(false);

  // Fetch contractor's projects
  const { data: projects = [], isLoading: projectsLoading } = useQuery({
    queryKey: ['contractor-projects', user?.id],
    queryFn: async () => {
      if (!user?.id) return [];

      const { data, error } = await supabase
        .from('projects')
        .select('id, name')
        .eq('contractor_id', user.id)
        .order('name');

      if (error) {
        console.error('Error fetching projects:', error);
        throw error;
      }

      return data || [];
    },
    enabled: !!user?.id,
  });

  // Fetch announcements
  const { data: announcements = [], isLoading: announcementsLoading, refetch: refetchAnnouncements } = useQuery({
    queryKey: ['contractor-announcements', user?.id],
    queryFn: async (): Promise<Announcement[]> => {
      if (!user?.id) return [];

      const { data, error } = await supabase
        .from('announcements')
        .select(`
          *,
          projects!inner (
            id,
            name
          )
        `)
        .eq('contractor_id', user.id)
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Error fetching announcements:', error);
        throw error;
      }

      return data || [];
    },
    enabled: !!user?.id,
  });

  // Filter announcements
  const filteredAnnouncements = announcements.filter(announcement => {
    const matchesSearch = announcement.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         announcement.content.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesProject = selectedProject === 'all' || announcement.project_id === selectedProject;
    
    return matchesSearch && matchesProject;
  });

  // Calculate statistics
  const stats = {
    total: announcements.length,
    thisMonth: announcements.filter(a => {
      const announcementDate = new Date(a.created_at);
      const now = new Date();
      return announcementDate.getMonth() === now.getMonth() && 
             announcementDate.getFullYear() === now.getFullYear();
    }).length,
    projects: new Set(announcements.map(a => a.project_id)).size,
    avgPerProject: announcements.length > 0 ? Math.round(announcements.length / Math.max(1, new Set(announcements.map(a => a.project_id)).size)) : 0
  };

  const handleNewMessage = () => {
    setShowCreateDialog(true);
  };

  const handleAnnouncementCreated = () => {
    refetchAnnouncements();
  };

  if (projectsLoading || announcementsLoading) {
    return (
      <div className="min-h-screen bg-gray-50 p-6" dir="rtl">
        <LoadingOverlay isLoading={true} message="טוען הודעות...">
          <div className="max-w-7xl mx-auto">
            <div className="h-96 bg-gray-100 animate-pulse rounded-xl"></div>
          </div>
        </LoadingOverlay>
      </div>
    );
  }

  return (
    <>
      <div dir="rtl" className="p-6 max-w-7xl mx-auto space-y-6">
        {/* Header Section */}
        <div className="bg-gradient-to-l from-blue-50 to-indigo-50 rounded-xl p-6 border border-blue-100">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2 flex items-center gap-3">
                <MessageCircle className="h-8 w-8 text-blue-600" />
                הודעות ועדכונים
              </h1>
              <p className="text-gray-600 mb-2">נהל הודעות ועדכונים לדיירים בפרויקטים שלך</p>
              <div className="flex items-center gap-2 text-gray-600">
                <Send className="h-5 w-5 text-blue-500" />
                <span className="text-sm font-medium">שלח עדכונים לכל הדיירים או לפרויקט ספציפי</span>
              </div>
            </div>
            
            <div className="flex flex-col sm:flex-row gap-3">
              <Button 
                className="gap-2 bg-blue-600 hover:bg-blue-700 shadow-md transition-all duration-200 hover:shadow-lg"
                onClick={handleNewMessage}
              >
                <Plus className="h-4 w-4" />
                הודעה חדשה
              </Button>
            </div>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card className="border-0 shadow-sm hover:shadow-md transition-all duration-200 bg-gradient-to-br from-blue-50 to-blue-100">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div className="text-right">
                  <p className="text-sm font-medium text-blue-700 mb-1">סה״כ הודעות</p>
                  <p className="text-3xl font-bold text-blue-900">{stats.total}</p>
                </div>
                <div className="text-blue-700 bg-blue-200 p-3 rounded-full">
                  <MessageCircle className="h-6 w-6" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-sm hover:shadow-md transition-all duration-200 bg-gradient-to-br from-green-50 to-green-100">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div className="text-right">
                  <p className="text-sm font-medium text-green-700 mb-1">החודש</p>
                  <p className="text-3xl font-bold text-green-900">{stats.thisMonth}</p>
                </div>
                <div className="text-green-700 bg-green-200 p-3 rounded-full">
                  <Calendar className="h-6 w-6" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-sm hover:shadow-md transition-all duration-200 bg-gradient-to-br from-purple-50 to-purple-100">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div className="text-right">
                  <p className="text-sm font-medium text-purple-700 mb-1">פרויקטים פעילים</p>
                  <p className="text-3xl font-bold text-purple-900">{stats.projects}</p>
                </div>
                <div className="text-purple-700 bg-purple-200 p-3 rounded-full">
                  <Building2 className="h-6 w-6" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-sm hover:shadow-md transition-all duration-200 bg-gradient-to-br from-orange-50 to-orange-100">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div className="text-right">
                  <p className="text-sm font-medium text-orange-700 mb-1">ממוצע לפרויקט</p>
                  <p className="text-3xl font-bold text-orange-900">{stats.avgPerProject}</p>
                </div>
                <div className="text-orange-700 bg-orange-200 p-3 rounded-full">
                  <Users className="h-6 w-6" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Filters Section */}
        <Card className="shadow-lg border-gray-200">
          <CardHeader className="bg-gradient-to-l from-gray-50 to-gray-100 border-b border-gray-200">
            <CardTitle className="text-xl font-bold text-gray-900 text-right flex items-center gap-2">
              <Search className="w-5 h-5 text-gray-600" />
              חיפוש וסינון
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="relative flex-1">
                <Search className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                <Input
                  placeholder="חיפוש הודעות..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pr-10"
                  dir="rtl"
                />
              </div>
              <div className="flex-1">
                <select
                  value={selectedProject}
                  onChange={(e) => setSelectedProject(e.target.value)}
                  className="w-full bg-white border-gray-200 focus:border-blue-400 focus:ring-blue-400 text-right rounded-md border px-3 py-2 text-sm"
                  dir="rtl"
                >
                  <option value="all">כל הפרויקטים</option>
                  {projects.map((project) => (
                    <option key={project.id} value={project.id}>
                      {project.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Messages List */}
        <Card className="shadow-lg border-gray-200">
          <CardHeader className="bg-gradient-to-l from-blue-50 to-indigo-50 border-b border-gray-200">
            <CardTitle className="text-xl font-bold text-gray-900 text-right flex items-center justify-between">
              <div className="flex items-center gap-2">
                <MessageCircle className="w-5 h-5 text-blue-600" />
                הודעות ({filteredAnnouncements.length})
              </div>
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            {filteredAnnouncements.length === 0 ? (
              <div className="text-center py-12">
                <div className="bg-gray-50 rounded-full w-16 h-16 mx-auto mb-4 flex items-center justify-center">
                  <MessageCircle className="h-8 w-8 text-gray-300" />
                </div>
                <p className="text-gray-500 text-lg font-medium mb-2">
                  {searchTerm || selectedProject !== 'all' ? 'לא נמצאו הודעות' : 'אין הודעות עדיין'}
                </p>
                <p className="text-gray-400 text-sm">
                  {searchTerm || selectedProject !== 'all' ? 'נסה לשנות את הסינון' : 'כאשר תשלח הודעות, הן יופיעו כאן'}
                </p>
              </div>
            ) : (
              <div className="divide-y divide-gray-100">
                {filteredAnnouncements.map((announcement) => (
                  <div key={announcement.id} className="p-6 hover:bg-gray-50 transition-colors">
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex items-center gap-2">
                        <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">
                          <Building2 className="w-3 h-3 ml-1" />
                          {announcement.projects?.name}
                        </Badge>
                      </div>
                      <div className="flex items-center gap-2">
                        <Button size="sm" variant="outline" className="gap-1">
                          <Eye className="h-3 w-3" />
                          צפייה
                        </Button>
                        <Button size="sm" variant="outline" className="gap-1">
                          <Send className="h-3 w-3" />
                          שלח מחדש
                        </Button>
                        <Button size="sm" variant="outline" className="gap-1 text-red-600 hover:text-red-700">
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
                        <Users className="h-4 w-4" />
                        <span>נשלח לכל הדיירים</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Create Announcement Dialog */}
      <CreateAnnouncementDialog
        open={showCreateDialog}
        onOpenChange={setShowCreateDialog}
        projects={projects}
        onAnnouncementCreated={handleAnnouncementCreated}
      />
    </>
  );
};

export default ContractorMessagesPage;
