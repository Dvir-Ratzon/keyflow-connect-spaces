import React from 'react';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Button } from '@/components/ui/button';
import { ChevronDown } from 'lucide-react';

interface ServiceRequestsProjectDropdownProps {
  selectedProject: string;
  setSelectedProject: (project: string) => void;
  projects: Array<{ id: string; name: string }>;
}

const ServiceRequestsProjectDropdown = ({
  selectedProject,
  setSelectedProject,
  projects
}: ServiceRequestsProjectDropdownProps) => {
  const handleProjectViewOption = (option: 'all' | 'specific') => {
    if (option === 'all') {
      setSelectedProject('all');
    } else if (option === 'specific') {
      // For now, just show an alert - in the future this could open a project selection modal
      alert('בקרוב: אפשרות לבחירת פרויקט מסוים');
    }
  };

  return (
    <DropdownMenu dir="rtl">
      <DropdownMenuTrigger asChild>
        <Button variant="outline" className="h-12 px-6 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white border-0 shadow-lg hover:shadow-xl transition-all duration-300 flex items-center gap-2">
          <i className="fas fa-building text-lg"></i>
          כל הפרוייקטים
          <ChevronDown className="h-4 w-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-80 bg-white border border-gray-200 shadow-xl rounded-lg p-2" align="end">
        <DropdownMenuItem 
          onClick={() => handleProjectViewOption('all')}
          className="text-right hover:bg-blue-50 transition-colors duration-200 py-3 px-4 cursor-pointer rounded-md"
        >
          <div className="flex items-center justify-end gap-3 w-full justify-end text-right">
            <span className="font-medium text-right w-full">צפייה בכלל הקריאות מכל הפרויקטים</span>
            <i className="fas fa-globe text-blue-500"></i>
          </div>
        </DropdownMenuItem>
        <DropdownMenuItem 
          onClick={() => handleProjectViewOption('specific')}
          className="text-right hover:bg-purple-50 transition-colors duration-200 py-3 px-4 cursor-pointer rounded-md"
        >
          <div className="flex items-center justify-end gap-3 w-full justify-end text-right">
            <span className="font-medium text-right w-full">צפייה בקריאות שירות של פרויקט מסוים (לבחירה)</span>
            <i className="fas fa-building text-purple-500"></i>
          </div>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

export default ServiceRequestsProjectDropdown;
