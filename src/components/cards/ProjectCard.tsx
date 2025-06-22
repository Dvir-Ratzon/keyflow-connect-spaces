
import { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Copy, Key, ChevronUp, ChevronDown, Users, Wrench, Megaphone, RefreshCw } from 'lucide-react';
import { toast } from 'sonner';

interface Project {
  id: string;
  name: string;
  address: string;
  access_code: string;
  status: string;
  description?: string;
  project_codes?: { code: string }[];
}

interface ProjectCardProps {
  project: Project & { active_code?: string };
  onManageTenants: (project: Project) => void;
  onViewServiceRequests: (project: Project) => void;
  onCreateAnnouncement: (project: Project) => void;
  onGenerateCode: (project: Project) => void;
  activeCode?: string;
}

const ProjectCard = ({ 
  project, 
  onManageTenants, 
  onViewServiceRequests, 
  onCreateAnnouncement, 
  onGenerateCode,
  activeCode
}: ProjectCardProps) => {
  const projectCode = activeCode || project.active_code || project.project_codes?.[0]?.code || project.access_code;
  const [isExpanded, setIsExpanded] = useState(false);
  
  // הוסף סטטוס עם צבע מתאים לפי סטטוס הפרויקט
  const statusColors = {
    'planning': 'bg-blue-100 text-blue-800',
    'active': 'bg-green-100 text-green-800',
    'paused': 'bg-yellow-100 text-yellow-800',
    'completed': 'bg-gray-100 text-gray-800',
  };

  const getStatusLabel = (status: string) => {
    const statusLabels = {
      'planning': 'תכנון',
      'active': 'פעיל',
      'paused': 'מושהה',
      'completed': 'הושלם',
    };
    return statusLabels[status as keyof typeof statusLabels] || status;
  };
  
  return (
    <Card className={`bg-white shadow-md border-2 transition-all ${isExpanded ? 'border-primary' : 'border-transparent'} mb-4`}>
      <CardHeader className="pb-3">
        <div className="flex justify-between items-start">
          <div>
            <h3 className="font-bold text-xl">{project.name}</h3>
            <p className="text-gray-600 text-sm mt-1">{project.address}</p>
          </div>
          <div>
            <Badge className={`${statusColors[project.status as keyof typeof statusColors] || 'bg-gray-100 text-gray-800'} ml-2`}>
              {getStatusLabel(project.status)}
            </Badge>
          </div>
        </div>
      </CardHeader>
      
      <CardContent>
        <div className="mt-3">
          <div className="bg-gray-50 p-2 rounded flex items-center gap-2">
            <Key className="h-4 w-4 text-yellow-600" />
            <span className="font-medium">קוד גישה:</span>
            <span className="font-mono font-bold">{projectCode}</span>
            
            <Button
              variant="ghost"
              size="sm"
              onClick={(e) => {
                e.stopPropagation();
                navigator.clipboard.writeText(projectCode);
                toast.success("הקוד הועתק ללוח");
              }}
            >
              <Copy className="h-4 w-4" />
            </Button>
            
            <Button
              variant="ghost"
              size="sm"
              onClick={(e) => {
                e.stopPropagation();
                onGenerateCode(project);
              }}
              title="צור קוד גישה חדש"
            >
              <RefreshCw className="h-4 w-4" />
            </Button>
          </div>
        </div>
        
        <div className="mt-4 flex gap-2 flex-wrap">
          <Button 
            variant="secondary" 
            size="sm" 
            className="flex items-center gap-1"
            onClick={() => setIsExpanded(!isExpanded)}
          >
            {isExpanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
            {isExpanded ? 'הסתר אפשרויות' : 'הצג אפשרויות'}
          </Button>
        </div>
        
        {isExpanded && (
          <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-2">
            <Button 
              variant="outline" 
              onClick={() => onManageTenants(project)}
              className="flex items-center gap-2"
            >
              <Users className="h-4 w-4" />
              ניהול דיירים
            </Button>
            <Button 
              variant="outline"
              onClick={() => onViewServiceRequests(project)}
              className="flex items-center gap-2"
            >
              <Wrench className="h-4 w-4" />
              פניות שירות
            </Button>
            <Button 
              variant="outline"
              onClick={() => onCreateAnnouncement(project)}
              className="flex items-center gap-2"
            >
              <Megaphone className="h-4 w-4" />
              הודעה לדיירים
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default ProjectCard;
