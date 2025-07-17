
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
    <div className="space-y-2" dir="rtl" style={{direction: 'rtl', textAlign: 'right'}}>
      <Label htmlFor="project" className="text-right w-full block">פרויקט</Label>
      <Select value={selectedProjectId} onValueChange={onProjectChange} dir="rtl">
        <SelectTrigger dir="rtl" className="text-right justify-end" style={{direction: 'rtl', textAlign: 'right'}}>
          <SelectValue placeholder="בחר פרויקט" dir="rtl" className="text-right" style={{direction: 'rtl', textAlign: 'right'}} />
        </SelectTrigger>
        <SelectContent dir="rtl" className="text-right" style={{direction: 'rtl', textAlign: 'right'}}>
          {projects.map((project) => (
            <SelectItem key={project.id} value={project.id} dir="rtl" className="text-right justify-end" style={{direction: 'rtl', textAlign: 'right'}}>
              {project.name}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
};

export default ProjectSelector;
