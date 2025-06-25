
import React, { memo } from 'react';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Plus, User, ChevronDown, ClipboardList } from 'lucide-react';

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
    <div className="p-6 bg-white border border-gray-200 shadow-lg rounded-2xl mb-6">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-3xl font-bold text-gray-900 text-right flex items-center gap-3">
          <span className="w-7 h-7 bg-blue-100 rounded-full flex items-center justify-center">
            <ClipboardList className="w-5 h-5 text-blue-600" />
          </span>
          ניהול בקשות שירות
        </h2>
        <Button 
          className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white shadow-md hover:shadow-lg transition-all duration-300 transform hover:scale-105 px-5 py-2 h-11 text-sm font-medium rounded-xl"
          onClick={onCreateRequest}
        >
          <Plus className="w-4 h-4 ml-2" />
          בקשה חדשה
        </Button>
      </div>
    </div>
  );
});

ServiceRequestsHeader.displayName = 'ServiceRequestsHeader';

export default ServiceRequestsHeader;
