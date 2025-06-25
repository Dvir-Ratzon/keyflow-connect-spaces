
import React, { memo } from 'react';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Plus, User, ChevronDown } from 'lucide-react';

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
    <div className="mb-8">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
            <User className="w-6 h-6 text-blue-600" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              שלום, {profileName || 'קבלן'}!
            </h1>
            <p className="text-gray-600 text-sm">ברוך הבא לפלטפורמת ניהול הדיירים שלך</p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <Select value={selectedProject} onValueChange={setSelectedProject} dir="rtl">
            <SelectTrigger className="w-48 bg-white border-gray-200">
              <SelectValue placeholder="כל הפרויקטים" />
              <ChevronDown className="w-4 h-4" />
            </SelectTrigger>
            <SelectContent align="end" dir="rtl">
              <SelectItem value="all">כל הפרויקטים</SelectItem>
              {projects.map((project) => (
                <SelectItem key={project.id} value={project.id}>
                  {project.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Button 
            className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg shadow-sm"
            onClick={onCreateRequest}
          >
            <Plus className="w-4 h-4 ml-2" />
            בקשה חדשה
          </Button>
        </div>
      </div>
    </div>
  );
});

ServiceRequestsHeader.displayName = 'ServiceRequestsHeader';

export default ServiceRequestsHeader;
