
import React, { memo } from 'react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

interface ServiceRequestsHeaderProps {
  profileName?: string;
  selectedProject: string;
  setSelectedProject: (project: string) => void;
  projects: Array<{ id: string; name: string }>;
}

const ServiceRequestsHeader = memo(({
  profileName,
  selectedProject,
  setSelectedProject,
  projects
}: ServiceRequestsHeaderProps) => {
  const selectedProjectName = projects.find(p => p.id === selectedProject)?.name || 'כל הפרויקטים';
  
  return (
    <div className="bg-gradient-to-l from-blue-600 via-indigo-600 to-purple-600 rounded-3xl border border-blue-200 shadow-2xl p-8 mb-6 transition-all duration-300 hover:shadow-3xl">
      <div className="flex items-center justify-between">
        {/* Welcome Section */}
        <div className="text-right text-white">
          <div className="flex items-center justify-end gap-3 mb-2">
            <h1 className="text-3xl font-bold">
              שלום, {profileName || 'יוסי'}! 👋
            </h1>
            <div className="w-10 h-10 bg-white bg-opacity-20 rounded-full flex items-center justify-center backdrop-blur-sm">
              <i className="fas fa-user text-white text-lg"></i>
            </div>
          </div>
          <p className="text-blue-100 text-lg font-medium">
            ברוך הבא לפלטפורמת ניהול בקשות השירות שלך
          </p>
          <div className="flex items-center justify-end gap-4 mt-3 text-blue-100">
            <span className="flex items-center gap-2">
              <i className="fas fa-clipboard-list"></i>
              ניהול מקצועי
            </span>
            <span className="flex items-center gap-2">
              <i className="fas fa-bolt"></i>
              עדכונים בזמן אמת
            </span>
            <span className="flex items-center gap-2">
              <i className="fas fa-mobile-alt"></i>
              נגיש ממכל מקום
            </span>
          </div>
        </div>
        
        {/* Project Selection */}
        <div className="flex items-center gap-4">
          <div className="bg-white bg-opacity-10 backdrop-blur-sm rounded-2xl p-4 border border-white border-opacity-20">
            <div className="text-white text-right mb-2">
              <span className="text-sm font-medium flex items-center justify-end gap-2">
                <span>פרויקט נוכחי</span>
                <i className="fas fa-building"></i>
              </span>
            </div>
            <Select value={selectedProject} onValueChange={setSelectedProject}>
              <SelectTrigger className="w-72 h-12 border-2 border-white border-opacity-30 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 text-right bg-white bg-opacity-90 backdrop-blur-sm">
                <div className="flex items-center gap-3 w-full justify-between">
                  <i className="fas fa-building text-blue-600"></i>
                  <SelectValue className="text-right flex-1 font-medium text-gray-900" placeholder="בחר פרויקט..." />
                </div>
              </SelectTrigger>
              <SelectContent className="bg-white border-2 border-gray-200 rounded-xl shadow-2xl backdrop-blur-sm">
                {projects.map((project) => (
                  <SelectItem 
                    key={project.id} 
                    value={project.id} 
                    className="text-right hover:bg-blue-50 transition-colors duration-200 py-3 px-4 font-medium"
                  >
                    <div className="flex items-center justify-end gap-2">
                      <span>{project.name}</span>
                      <i className={`fas ${project.id === 'all' ? 'fa-globe' : 'fa-building'} text-blue-500`}></i>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <div className="text-blue-100 text-xs mt-1 text-right">
              כרגע מציג: <span className="font-bold">{selectedProjectName}</span>
            </div>
          </div>
        </div>
      </div>
      
      {/* Quick Stats Row */}
      <div className="mt-6 pt-6 border-t border-white border-opacity-20">
        <div className="grid grid-cols-4 gap-4">
          <div className="text-center bg-white bg-opacity-10 backdrop-blur-sm rounded-xl p-3 border border-white border-opacity-20">
            <i className="fas fa-clock text-yellow-300 text-lg mb-1"></i>
            <div className="text-white text-sm font-bold">בקשות ממתינות</div>
          </div>
          <div className="text-center bg-white bg-opacity-10 backdrop-blur-sm rounded-xl p-3 border border-white border-opacity-20">
            <i className="fas fa-tools text-blue-300 text-lg mb-1"></i>
            <div className="text-white text-sm font-bold">בקשות בטיפול</div>
          </div>
          <div className="text-center bg-white bg-opacity-10 backdrop-blur-sm rounded-xl p-3 border border-white border-opacity-20">
            <i className="fas fa-check-circle text-green-300 text-lg mb-1"></i>
            <div className="text-white text-sm font-bold">בקשות שהושלמו</div>
          </div>
          <div className="text-center bg-white bg-opacity-10 backdrop-blur-sm rounded-xl p-3 border border-white border-opacity-20">
            <i className="fas fa-chart-line text-purple-300 text-lg mb-1"></i>
            <div className="text-white text-sm font-bold">סה״כ בקשות</div>
          </div>
        </div>
      </div>
    </div>
  );
});

ServiceRequestsHeader.displayName = 'ServiceRequestsHeader';

export default ServiceRequestsHeader;
