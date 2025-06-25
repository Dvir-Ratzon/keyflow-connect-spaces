
import { useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { LoadingOverlay } from '@/components/ui/loading-overlay';
import {
  Building2,
  Wrench,
  Megaphone,
  AlertTriangle,
  Clock,
  Users,
  FileText,
  Settings
} from 'lucide-react';

interface Project {
  id: string;
  name: string;
  address: string;
  description?: string;
  tenantCount: number;
  pendingRequests: number;
  urgentRequests: number;
}

const ContractorHomePage = () => {
  const { profile, user } = useAuth();
  const [selectedProjectId, setSelectedProjectId] = useState<string>('');

  // Fetch contractor's projects
  const { data: projects = [], isLoading: projectsLoading } = useQuery({
    queryKey: ['contractor-projects', user?.id],
    queryFn: async () => {
      if (!user?.id) return [];

      const { data, error } = await supabase
        .from('projects')
        .select(`
          id,
          name,
          address,
          description
        `)
        .eq('contractor_id', user.id);

      if (error) {
        console.error('Error fetching projects:', error);
        throw error;
      }

      // For each project, get tenant count and service request stats
      const projectsWithStats = await Promise.all(
        (data || []).map(async (project) => {
          // Get tenant count
          const { count: tenantCount } = await supabase
            .from('project_tenants')
            .select('*', { count: 'exact', head: true })
            .eq('project_id', project.id);

          // Get service request stats
          const { data: serviceRequests } = await supabase
            .from('service_requests')
            .select('status, priority')
            .eq('project_id', project.id);

          const pendingRequests = serviceRequests?.filter(req => 
            req.status === 'pending' || req.status === 'in_progress'
          ).length || 0;

          const urgentRequests = serviceRequests?.filter(req => 
            req.priority === 'high' && (req.status === 'pending' || req.status === 'in_progress')
          ).length || 0;

          return {
            ...project,
            tenantCount: tenantCount || 0,
            pendingRequests,
            urgentRequests
          };
        })
      );

      return projectsWithStats;
    },
    enabled: !!user?.id
  });

  // Set first project as selected when projects load
  useState(() => {
    if (projects.length > 0 && !selectedProjectId) {
      setSelectedProjectId(projects[0].id);
    }
  });

  const selectedProject = projects.find(p => p.id === selectedProjectId) || projects[0];

  if (projectsLoading) {
    return (
      <div className="min-h-screen bg-gray-50 p-6" dir="rtl">
        <LoadingOverlay isLoading={true} message="טוען פרויקטים...">
          <div className="max-w-4xl mx-auto">
            <div className="h-96 bg-white rounded-lg"></div>
          </div>
        </LoadingOverlay>
      </div>
    );
  }

  if (projects.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50 p-6" dir="rtl">
        <div className="max-w-4xl mx-auto space-y-8">
          <div className="text-center">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">
              ברוך הבא, {profile?.full_name || 'קבלן'}
            </h1>
            <p className="text-gray-600 text-lg">
              ממשק ניהול פרויקטים ודיירים
            </p>
          </div>
          
          <Card className="bg-white shadow-sm border border-gray-200">
            <CardContent className="p-8 text-center">
              <Building2 className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                אין פרויקטים פעילים
              </h3>
              <p className="text-gray-600 mb-4">
                צור פרויקט ראשון כדי להתחיל לנהל דיירים וקריאות שירות
              </p>
              <Button className="bg-blue-600 hover:bg-blue-700 text-white">
                <Building2 className="h-4 w-4 ml-2" />
                צור פרויקט חדש
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6" dir="rtl">
      <div className="max-w-4xl mx-auto space-y-6">
        
        {/* Welcome Header */}
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-1">
            ברוך הבא, {profile?.full_name || 'קבלן'}
          </h1>
          <p className="text-gray-600">
            ממשק ניהול פרויקטים ודיירים
          </p>
        </div>

        {/* Project Selector */}
        <Card className="bg-white shadow-sm border border-gray-200">
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-medium text-gray-900 text-right flex items-center gap-2">
              <Building2 className="h-4 w-4 text-gray-600" />
              בחר פרויקט לעבודה
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Select value={selectedProjectId} onValueChange={setSelectedProjectId}>
              <SelectTrigger className="h-10 bg-white border-gray-200 text-right">
                <SelectValue placeholder="בחר פרויקט..." />
              </SelectTrigger>
              <SelectContent className="bg-white border-gray-200">
                {projects.map((project) => (
                  <SelectItem key={project.id} value={project.id}>
                    <div className="text-right">
                      <div className="font-medium text-gray-900">{project.name}</div>
                      <div className="text-xs text-gray-500">{project.address} - {project.tenantCount} דיירים</div>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </CardContent>
        </Card>

        {/* Current Project Info */}
        {selectedProject && (
          <Card className="bg-gradient-to-l from-blue-50 to-blue-100 border border-blue-200">
            <CardContent className="p-4">
              <div className="text-right">
                <h2 className="text-xl font-semibold text-gray-900 mb-1">{selectedProject.name}</h2>
                <p className="text-gray-600 text-sm mb-3">{selectedProject.address}</p>
                <div className="flex items-center justify-end gap-2">
                  <span className="bg-blue-600 text-white px-2 py-1 rounded text-xs font-medium">
                    {selectedProject.tenantCount} דיירים פעילים
                  </span>
                  <Users className="h-4 w-4 text-gray-600" />
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Primary Actions */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Button 
            size="lg" 
            className="h-14 bg-gray-900 hover:bg-gray-800 text-white text-base font-medium justify-between"
          >
            <div className="flex items-center gap-2">
              <Wrench className="h-5 w-5" />
              <span>קריאות שירות</span>
            </div>
            {selectedProject && selectedProject.pendingRequests > 0 && (
              <Badge variant="secondary" className="bg-white text-gray-900 text-xs">
                {selectedProject.pendingRequests}
              </Badge>
            )}
          </Button>

          <Button 
            size="lg" 
            variant="outline"
            className="h-14 border border-gray-300 hover:bg-gray-50 text-gray-700 text-base font-medium justify-between"
          >
            <div className="flex items-center gap-2">
              <Megaphone className="h-5 w-5" />
              <span>שליחת הודעה</span>
            </div>
          </Button>
        </div>

        {/* Key Metrics Cards */}
        {selectedProject && (
          <div className="grid grid-cols-2 gap-4">
            <Card className="bg-white border border-red-200 hover:shadow-sm transition-shadow cursor-pointer">
              <CardContent className="p-4">
                <div className="text-center">
                  <AlertTriangle className="h-5 w-5 text-red-500 mx-auto mb-2" />
                  <div className="text-lg font-semibold text-gray-900">{selectedProject.urgentRequests}</div>
                  <p className="text-xs text-gray-600">דחופות</p>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-white border border-orange-200 hover:shadow-sm transition-shadow cursor-pointer">
              <CardContent className="p-4">
                <div className="text-center">
                  <Clock className="h-5 w-5 text-orange-500 mx-auto mb-2" />
                  <div className="text-lg font-semibold text-gray-900">{selectedProject.pendingRequests - selectedProject.urgentRequests}</div>
                  <p className="text-xs text-gray-600">ממתינות</p>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Quick Stats Overview */}
        {selectedProject && (
          <Card className="bg-white shadow-sm border border-gray-200">
            <CardContent className="p-4">
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4 text-center">
                <div>
                  <div className="text-xl font-semibold text-gray-900">{selectedProject.tenantCount}</div>
                  <p className="text-xs text-gray-600">סה"כ דיירים</p>
                </div>
                <div>
                  <div className="text-xl font-semibold text-blue-600">{selectedProject.pendingRequests}</div>
                  <p className="text-xs text-gray-600">קריאות פעילות</p>
                </div>
                <div className="col-span-2 md:col-span-1">
                  <div className="text-xl font-semibold text-green-600">95%</div>
                  <p className="text-xs text-gray-600">שביעות רצון</p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Secondary Actions */}
        <div className="flex flex-col sm:flex-row gap-3 justify-center pt-4 border-t border-gray-200">
          <Button variant="ghost" className="text-gray-600 hover:text-gray-900 hover:bg-gray-100 h-9">
            <Settings className="h-4 w-4 ml-2" />
            הגדרות פרויקט
          </Button>
          <Button variant="ghost" className="text-gray-600 hover:text-gray-900 hover:bg-gray-100 h-9">
            <FileText className="h-4 w-4 ml-2" />
            צפה בכל הפרויקטים
          </Button>
        </div>

      </div>
    </div>
  );
};

export default ContractorHomePage;
