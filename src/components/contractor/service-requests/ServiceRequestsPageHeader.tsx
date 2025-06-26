
import React from 'react';
import { Card } from '@/components/ui/card';
import ServiceRequestsProjectDropdown from './ServiceRequestsProjectDropdown';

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
          <ServiceRequestsProjectDropdown
            selectedProject={selectedProject}
            setSelectedProject={setSelectedProject}
            projects={projects}
          />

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
