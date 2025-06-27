
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Search } from 'lucide-react';
import { Database } from '@/integrations/supabase/types';

type Project = Database['public']['Tables']['projects']['Row'];

interface MessagesFiltersProps {
  searchTerm: string;
  setSearchTerm: (term: string) => void;
  selectedProject: string;
  setSelectedProject: (projectId: string) => void;
  projects: Project[];
}

const MessagesFilters = ({
  searchTerm,
  setSearchTerm,
  selectedProject,
  setSelectedProject,
  projects
}: MessagesFiltersProps) => {
  return (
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
  );
};

export default MessagesFilters;
