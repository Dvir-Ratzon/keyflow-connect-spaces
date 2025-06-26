
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Search, Filter, Building } from 'lucide-react';

interface Project {
  id: string;
  name: string;
}

interface ServiceRequestFiltersProps {
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  selectedProject: string;
  setSelectedProject: (project: string) => void;
  statusFilter: string;
  setStatusFilter: (status: string) => void;
  priorityFilter: string;
  setPriorityFilter: (priority: string) => void;
  categoryFilter: string;
  setCategoryFilter: (category: string) => void;
  sortOrder: 'newest' | 'oldest' | 'priority' | 'tenant';
  setSortOrder: (order: 'newest' | 'oldest' | 'priority' | 'tenant') => void;
  projects: Project[];
}

const ServiceRequestFilters: React.FC<ServiceRequestFiltersProps> = ({
  searchQuery,
  setSearchQuery,
  selectedProject,
  setSelectedProject,
  statusFilter,
  setStatusFilter,
  priorityFilter,
  setPriorityFilter,
  categoryFilter,
  setCategoryFilter,
  sortOrder,
  setSortOrder,
  projects
}) => {
  const projectsForFilter = [{ id: 'all', name: 'כל הפרויקטים' }, ...projects];

  return (
    <Card className="mb-8 shadow-xl border-2 border-gray-100">
      <CardHeader className="bg-gradient-to-r from-gray-50 to-blue-50 rounded-t-xl">
        <CardTitle className="flex items-center gap-3 text-right text-2xl">
          <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
            <Filter className="w-5 h-5 text-white" />
          </div>
          סינון וחיפוש מתקדם
        </CardTitle>
      </CardHeader>
      <CardContent className="p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-4">
          
          {/* Enhanced Search */}
          <div className="relative lg:col-span-2">
            <Search className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <Input
              type="text"
              placeholder="חפש בקשות, דיירים, תיאורים..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pr-12 text-right h-12 border-2 border-gray-200 focus:border-blue-500 shadow-sm"
            />
          </div>

          {/* Project Filter */}
          <Select value={selectedProject} onValueChange={setSelectedProject}>
            <SelectTrigger className="text-right h-12 border-2 border-gray-200 focus:border-blue-500 shadow-sm">
              <SelectValue placeholder="בחר פרויקט" />
            </SelectTrigger>
            <SelectContent className="z-50 bg-white border-2 shadow-2xl">
              {projectsForFilter.map(project => (
                <SelectItem key={project.id} value={project.id}>
                  <div className="flex items-center gap-2">
                    <Building className="w-4 h-4" />
                    {project.name}
                  </div>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          {/* Status Filter */}
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="text-right h-12 border-2 border-gray-200 focus:border-blue-500 shadow-sm">
              <SelectValue placeholder="סטטוס" />
            </SelectTrigger>
            <SelectContent className="z-50 bg-white border-2 shadow-2xl">
              <SelectItem value="all">כל הסטטוסים</SelectItem>
              <SelectItem value="pending">👁 פתוח</SelectItem>
              <SelectItem value="in_progress">🕒 בטיפול</SelectItem>
              <SelectItem value="completed">✅ הושלם</SelectItem>
              <SelectItem value="cancelled">❌ בוטל</SelectItem>
            </SelectContent>
          </Select>

          {/* Priority Filter */}
          <Select value={priorityFilter} onValueChange={setPriorityFilter}>
            <SelectTrigger className="text-right h-12 border-2 border-gray-200 focus:border-blue-500 shadow-sm">
              <SelectValue placeholder="עדיפות" />
            </SelectTrigger>
            <SelectContent className="z-50 bg-white border-2 shadow-2xl">
              <SelectItem value="all">כל העדיפויות</SelectItem>
              <SelectItem value="urgent">🔴 דחוף</SelectItem>
              <SelectItem value="high">🟡 גבוה</SelectItem>
              <SelectItem value="medium">🟢 בינוני</SelectItem>
              <SelectItem value="low">⚪ נמוך</SelectItem>
            </SelectContent>
          </Select>

          {/* Sort */}
          <Select value={sortOrder} onValueChange={(value: string) => setSortOrder(value as 'newest' | 'oldest' | 'priority' | 'tenant')}>
            <SelectTrigger className="text-right h-12 border-2 border-gray-200 focus:border-blue-500 shadow-sm">
              <SelectValue placeholder="מיון" />
            </SelectTrigger>
            <SelectContent className="z-50 bg-white border-2 shadow-2xl">
              <SelectItem value="newest">החדשים ביותר</SelectItem>
              <SelectItem value="oldest">הישנים ביותר</SelectItem>
              <SelectItem value="priority">לפי עדיפות</SelectItem>
              <SelectItem value="tenant">לפי דייר</SelectItem>
            </SelectContent>
          </Select>

        </div>
      </CardContent>
    </Card>
  );
};

export default ServiceRequestFilters;
