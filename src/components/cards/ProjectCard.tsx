
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  Users, 
  MessageSquare, 
  AlertTriangle, 
  QrCode, 
  Trash2,
  Calendar,
  MapPin
} from 'lucide-react';
import { Database } from '@/integrations/supabase/types';
import { format } from 'date-fns';
import { he } from 'date-fns/locale';

type Project = Database['public']['Tables']['projects']['Row'];

interface ProjectCardProps {
  project: Project & { active_code?: string; code_exists?: boolean };
  onManageTenants: (project: Project) => void;
  onViewServiceRequests: (project: Project) => void;
  onCreateAnnouncement: (project: Project) => void;
  onGenerateCode: (project: Project) => void;
  onDeleteProject?: (project: Project) => void;
  activeCode?: string;
}

const ProjectCard = ({ 
  project, 
  onManageTenants, 
  onViewServiceRequests, 
  onCreateAnnouncement, 
  onGenerateCode,
  onDeleteProject,
  activeCode 
}: ProjectCardProps) => {
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'bg-green-100 text-green-800';
      case 'planning': return 'bg-blue-100 text-blue-800';
      case 'completed': return 'bg-gray-100 text-gray-800';
      case 'paused': return 'bg-yellow-100 text-yellow-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'active': return 'פעיל';
      case 'planning': return 'בתכנון';
      case 'completed': return 'הושלם';
      case 'paused': return 'הושהה';
      default: return status;
    }
  };

  return (
    <Card className="hover:shadow-md transition-shadow">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="flex-1 text-right">
            <CardTitle className="text-lg">{project.name}</CardTitle>
            <CardDescription className="mt-1">
              <div className="flex items-center gap-2 text-right">
                <span>{project.address}</span>
                <MapPin className="h-4 w-4" />
              </div>
              {project.created_at && (
                <div className="flex items-center gap-2 text-right mt-1 text-sm">
                  <span>נוצר ב-{format(new Date(project.created_at), 'dd/MM/yyyy', { locale: he })}</span>
                  <Calendar className="h-4 w-4" />
                </div>
              )}
            </CardDescription>
          </div>
          <Badge className={getStatusColor(project.status || 'planning')}>
            {getStatusText(project.status || 'planning')}
          </Badge>
        </div>
        
        {project.description && (
          <p className="text-sm text-gray-600 text-right mt-2">
            {project.description}
          </p>
        )}

        {activeCode && (
          <div className="bg-blue-50 p-3 rounded-lg text-center mt-3">
            <p className="text-sm text-blue-700 mb-1">קוד גישה פעיל</p>
            <p className="font-mono text-lg font-bold text-blue-900">{activeCode}</p>
          </div>
        )}
      </CardHeader>
      
      <CardContent>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-4">
          <Button
            variant="outline"
            size="sm"
            onClick={() => onManageTenants(project)}
            className="flex items-center gap-2 text-sm"
          >
            <Users className="h-4 w-4" />
            דיירים
          </Button>
          
          <Button
            variant="outline"
            size="sm"
            onClick={() => onViewServiceRequests(project)}
            className="flex items-center gap-2 text-sm"
          >
            <AlertTriangle className="h-4 w-4" />
            קריאות
          </Button>
          
          <Button
            variant="outline"
            size="sm"
            onClick={() => onCreateAnnouncement(project)}
            className="flex items-center gap-2 text-sm"
          >
            <MessageSquare className="h-4 w-4" />
            הודעה
          </Button>
          
          <Button
            variant="outline"
            size="sm"
            onClick={() => onGenerateCode(project)}
            className="flex items-center gap-2 text-sm"
          >
            <QrCode className="h-4 w-4" />
            קוד חדש
          </Button>
        </div>

        {onDeleteProject && (
          <div className="border-t pt-3">
            <Button
              variant="destructive"
              size="sm"
              onClick={() => onDeleteProject(project)}
              className="w-full flex items-center gap-2 text-sm"
            >
              <Trash2 className="h-4 w-4" />
              מחק פרויקט
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default ProjectCard;
