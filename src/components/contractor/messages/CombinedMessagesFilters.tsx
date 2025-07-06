
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Search, Users, User, Calendar, Filter } from 'lucide-react';
import { Database } from '@/integrations/supabase/types';

type Project = Database['public']['Tables']['projects']['Row'];

interface CombinedMessagesFiltersProps {
  searchTerm: string;
  setSearchTerm: (term: string) => void;
  selectedProject: string;
  setSelectedProject: (projectId: string) => void;
  projects: Project[];
  selectedFilter: string;
  onFilterChange: (filter: string) => void;
  dateFilter: string;
  onDateFilterChange: (filter: string) => void;
}

const CombinedMessagesFilters = ({
  searchTerm,
  setSearchTerm,
  selectedProject,
  setSelectedProject,
  projects,
  selectedFilter,
  onFilterChange,
  dateFilter,
  onDateFilterChange
}: CombinedMessagesFiltersProps) => {
  const messageFilters = [
    { id: 'all', label: 'כל ההודעות', icon: Filter },
    { id: 'general', label: 'הודעות כלליות', icon: Users },
    { id: 'targeted', label: 'הודעות ספציפיות', icon: User },
  ];

  const dateFilters = [
    { id: 'all', label: 'כל התקופה' },
    { id: 'week', label: 'השבוע' },
    { id: 'month', label: 'החודש' },
    { id: 'year', label: 'השנה' },
  ];

  return (
    <Card className="border border-gray-200" dir="rtl">
      <CardContent className="px-4 py-3 space-y-3">
        {/* Search and Project Selection */}
        <div className="flex flex-col sm:flex-row gap-2">
          <div className="relative flex-1">
            <Search className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
            <Input
              placeholder="חיפוש הודעות..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pr-10 h-9"
              dir="rtl"
            />
          </div>
          <div className="flex-1">
            <select
              value={selectedProject}
              onChange={(e) => setSelectedProject(e.target.value)}
              className="w-full h-9 bg-white border border-gray-200 focus:border-blue-400 focus:ring-blue-400 text-right rounded-md px-3 py-1 text-sm"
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

        {/* Message Type and Date Filters in one row on larger screens */}
        <div className="flex flex-col lg:flex-row gap-3">
          {/* Message Type Filters */}
          <div className="flex-1">
            <h3 className="text-xs font-medium text-gray-600 mb-1.5 flex items-center gap-1">
              <Filter className="h-3 w-3" />
              סוג הודעה
            </h3>
            <div className="flex flex-wrap gap-1.5">
              {messageFilters.map((filter) => {
                const Icon = filter.icon;
                return (
                  <Button
                    key={filter.id}
                    variant={selectedFilter === filter.id ? "default" : "outline"}
                    size="sm"
                    onClick={() => onFilterChange(filter.id)}
                    className="gap-1.5 h-8 px-2 text-xs"
                  >
                    <Icon className="h-3 w-3" />
                    {filter.label}
                  </Button>
                );
              })}
            </div>
          </div>

          {/* Date Filters */}
          <div className="flex-1">
            <h3 className="text-xs font-medium text-gray-600 mb-1.5 flex items-center gap-1">
              <Calendar className="h-3 w-3" />
              תקופת זמן
            </h3>
            <div className="flex flex-wrap gap-1.5">
              {dateFilters.map((filter) => (
                <Badge
                  key={filter.id}
                  variant={dateFilter === filter.id ? "default" : "outline"}
                  className="cursor-pointer hover:bg-blue-50 transition-colors text-xs h-8 px-2"
                  onClick={() => onDateFilterChange(filter.id)}
                >
                  {filter.label}
                </Badge>
              ))}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default CombinedMessagesFilters;
