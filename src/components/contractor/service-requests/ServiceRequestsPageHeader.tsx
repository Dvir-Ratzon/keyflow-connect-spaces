
import React from 'react';
import { Card } from '@/components/ui/card';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Button } from '@/components/ui/button';
import { ChevronDown } from 'lucide-react';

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
    <div className="mb-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-4xl font-bold text-gray-900 mb-3">
            ניהול בקשות שירות
          </h1>
          <p className="text-gray-600 text-lg">
            שלום {contractorName}, כאן תוכל לנהל את כל בקשות השירות מהדיירים
          </p>
        </div>
        <div className="flex items-center gap-4">
          {/* Project Selection Dropdown */}
          <DropdownMenu dir="rtl">
            <DropdownMenuTrigger asChild>
              <Button 
                variant="outline" 
                className="h-12 px-6 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white border-0 shadow-lg hover:shadow-xl transition-all duration-300 flex items-center gap-2"
              >
                <i className="fas fa-building text-lg"></i>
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
                  <span className="font-medium">כל הפרוייקטים</span>
                  <i className="fas fa-globe text-blue-500"></i>
                </div>
              </DropdownMenuItem>
              
              {projects.map((project) => (
                <DropdownMenuItem 
                  key={project.id}
                  onClick={() => setSelectedProject(project.id)}
                  className={`text-right hover:bg-purple-50 transition-colors duration-200 py-3 px-4 cursor-pointer rounded-md ${selectedProject === project.id ? 'bg-purple-100 text-purple-800' : ''}`}
                >
                  <div className="flex items-center justify-end gap-3 w-full">
                    <span className="font-medium">{project.name}</span>
                    <i className="fas fa-building text-purple-500"></i>
                  </div>
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>

          {/* Total Requests Card */}
          <Card className="px-6 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-lg">
            <div className="text-center">
              <p className="text-sm opacity-90">סה״כ בקשות</p>
              <p className="text-2xl font-bold">{totalRequests}</p>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default ServiceRequestsPageHeader;
