
import React, { memo } from 'react';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

interface ServiceRequestsHeaderProps {
  profileName?: string;
  selectedProject: string;
  setSelectedProject: (project: string) => void;
  projects: Array<{ id: string; name: string }>;
  onCreateRequest?: () => void;
}

const ServiceRequestsHeader = memo(({
  profileName,
  selectedProject,
  setSelectedProject,
  projects,
  onCreateRequest
}: ServiceRequestsHeaderProps) => {
  return (
    <div className="p-6 bg-gradient-to-r from-white to-blue-50 border border-gray-200 shadow-lg rounded-2xl">
      <div className="flex items-center justify-between">
        <div className="text-right">
          <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
            שלום, {profileName || 'יוסי'}!
          </h1>
          <p className="text-gray-500 mt-1">ברוך הבא לפלטפורמת ניהול הדיירים שלך</p>
        </div>
        
        <div className="flex items-center gap-4">
          <Select value={selectedProject} onValueChange={setSelectedProject}>
            <SelectTrigger className="w-64 h-11 border border-gray-300 rounded-xl shadow-sm hover:shadow-md transition-all duration-300">
              <div className="flex items-center gap-2">
                <i className="fas fa-building text-gray-400"></i>
                <SelectValue />
              </div>
            </SelectTrigger>
            <SelectContent className="bg-white border border-gray-200 rounded-xl shadow-lg">
              {projects.map((project) => (
                <SelectItem key={project.id} value={project.id} className="text-right hover:bg-gray-50">
                  {project.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          
          <Button 
            className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white shadow-md hover:shadow-lg transition-all duration-300 transform hover:scale-105 px-6 py-3 h-11 text-sm font-medium rounded-xl"
            onClick={onCreateRequest}
          >
            <i className="fas fa-plus ml-2"></i>
            בקשה חדשה
          </Button>
        </div>
      </div>
    </div>
  );
});

ServiceRequestsHeader.displayName = 'ServiceRequestsHeader';

export default ServiceRequestsHeader;
