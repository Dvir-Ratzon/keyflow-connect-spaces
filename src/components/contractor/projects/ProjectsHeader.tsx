
import React from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Plus, Search, Building2 } from 'lucide-react';

interface ProjectsHeaderProps {
  search: string;
  onSearchChange: (value: string) => void;
  onCreateProject: () => void;
}

const ProjectsHeader: React.FC<ProjectsHeaderProps> = ({
  search,
  onSearchChange,
  onCreateProject
}) => {
  return (
    <div className="bg-gradient-to-l from-blue-50 to-indigo-50 rounded-xl p-6 border border-blue-100">
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2 flex items-center gap-3">
            <Building2 className="h-8 w-8 text-blue-600" />
            הפרויקטים שלי
          </h1>
          <p className="text-gray-600">נהל את כל הפרויקטים שלך במקום אחד</p>
        </div>
        
        <div className="flex flex-col sm:flex-row gap-3 lg:min-w-96">
          <div className="relative flex-1">
            <Search className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
            <Input
              type="text"
              placeholder="חפש פרויקט או כתובת..."
              value={search}
              onChange={e => onSearchChange(e.target.value)}
              className="pr-10 bg-white border-gray-200 focus:border-blue-400 focus:ring-blue-400 text-right"
            />
          </div>
          <Button 
            className="gap-2 bg-blue-600 hover:bg-blue-700 shadow-md transition-all duration-200 hover:shadow-lg" 
            onClick={onCreateProject}
          >
            <Plus className="h-4 w-4" />
            פרויקט חדש
          </Button>
        </div>
      </div>
    </div>
  );
};

export default ProjectsHeader;
