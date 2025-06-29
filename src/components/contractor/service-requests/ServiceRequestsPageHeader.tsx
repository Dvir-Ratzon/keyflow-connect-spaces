import React from 'react';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Button } from '@/components/ui/button';
import { ChevronDown, Building2, BarChart3 } from 'lucide-react';

interface ServiceRequestsPageHeaderProps {
  contractorName: string;
  totalRequests: number;
  selectedProject: string;
  setSelectedProject: (project: string) => void;
  projects: Array<{ id: string; name: string }>;
}

const ServiceRequestsPageHeader = ({
  contractorName,
  totalRequests,
  selectedProject,
  setSelectedProject,
  projects
}: ServiceRequestsPageHeaderProps) => {
  const getSelectedProjectName = () => {
    if (selectedProject === 'all') return 'כל הפרוייקטים';
    const project = projects.find(p => p.id === selectedProject);
    return project ? project.name : 'כל הפרוייקטים';
  };

  return (
    <div className="bg-gradient-to-l from-blue-50 to-indigo-50 rounded-xl p-6 border border-blue-100" dir="rtl">
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2 flex items-center gap-3">
            <Building2 className="h-8 w-8 text-blue-600" />
            ניהול בקשות שירות
          </h1>
          <p className="text-gray-600 mb-2">שלום {contractorName}, כאן תוכל לנהל את כל בקשות השירות מהדיירים</p>
          <div className="flex items-center gap-2 text-gray-600">
            <BarChart3 className="h-5 w-5 text-blue-500" />
            <span className="text-sm font-medium">נתונים מעודכנים בזמן אמת</span>
          </div>
        </div>
        
        <div className="flex flex-col sm:flex-row gap-3 lg:min-w-96">
          <div className="relative flex-1">
            <DropdownMenu dir="rtl">
              <DropdownMenuTrigger asChild>
                <Button 
                  variant="outline" 
                  className="h-12 px-6 bg-blue-600 hover:bg-blue-700 text-white border-0 shadow-md transition-all duration-200 hover:shadow-lg flex items-center gap-2 w-full"
                >
                  <Building2 className="h-4 w-4" />
                  <span className="font-medium">{getSelectedProjectName()}</span>
                  <ChevronDown className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="w-80 bg-white border border-gray-200 shadow-xl rounded-lg p-2 z-50" align="end">
                <DropdownMenuItem 
                  onClick={() => setSelectedProject('all')}
                  className={`text-right hover:bg-blue-50 transition-colors duration-200 py-3 px-4 cursor-pointer rounded-md ${selectedProject === 'all' ? 'bg-blue-100 text-blue-800' : ''}`}
                >
                  <div className="flex items-center justify-end gap-3 w-full">
                    <span className="font-medium text-right w-full">כל הפרוייקטים</span>
                    <i className="fas fa-globe text-blue-500"></i>
                  </div>
                </DropdownMenuItem>
                
                {projects.map((project) => (
                  <DropdownMenuItem 
                    key={project.id}
                    onClick={() => setSelectedProject(project.id)}
                    className={`text-right hover:bg-blue-50 transition-colors duration-200 py-3 px-4 cursor-pointer rounded-md ${selectedProject === project.id ? 'bg-blue-100 text-blue-800' : ''}`}
                  >
                    <div className="flex items-center justify-end gap-3 w-full">
                      <span className="font-medium text-right w-full">{project.name}</span>
                      <i className="fas fa-building text-blue-500"></i>
                    </div>
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ServiceRequestsPageHeader;
