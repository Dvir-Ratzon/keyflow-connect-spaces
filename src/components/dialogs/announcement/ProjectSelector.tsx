
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Database } from '@/integrations/supabase/types';

type Project = Database['public']['Tables']['projects']['Row'];

interface ProjectSelectorProps {
  projects: Project[];
  selectedProjectId: string;
  onProjectChange: (projectId: string) => void;
}

const ProjectSelector = ({ projects, selectedProjectId, onProjectChange }: ProjectSelectorProps) => {
  return (
    <div className="space-y-2">
      <Label htmlFor="project">פרויקט</Label>
      <Select value={selectedProjectId} onValueChange={onProjectChange}>
        <SelectTrigger>
          <SelectValue placeholder="בחר פרויקט" />
        </SelectTrigger>
        <SelectContent>
          {projects.map((project) => (
            <SelectItem key={project.id} value={project.id}>
              {project.name}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
};

export default ProjectSelector;
