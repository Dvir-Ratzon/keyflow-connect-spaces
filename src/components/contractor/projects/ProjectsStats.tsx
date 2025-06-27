
import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Building2, Users, Calendar } from 'lucide-react';
import { ProjectWithStats } from '@/hooks/useContractorProjectsWithStats';

interface ProjectsStatsProps {
  projects: ProjectWithStats[];
}

const ProjectsStats: React.FC<ProjectsStatsProps> = ({ projects }) => {
  const totalProjects = projects.length;
  const totalTenants = projects.reduce((sum, p) => sum + p.tenants_count, 0);
  const activeProjects = projects.filter(p => p.status === 'active').length;

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      <Card className="border-0 shadow-md bg-gradient-to-br from-green-50 to-emerald-50">
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-green-700">סה"כ פרויקטים</p>
              <p className="text-2xl font-bold text-green-900">{totalProjects}</p>
            </div>
            <Building2 className="h-8 w-8 text-green-600" />
          </div>
        </CardContent>
      </Card>
      
      <Card className="border-0 shadow-md bg-gradient-to-br from-blue-50 to-cyan-50">
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-blue-700">סה"כ דיירים</p>
              <p className="text-2xl font-bold text-blue-900">{totalTenants}</p>
            </div>
            <Users className="h-8 w-8 text-blue-600" />
          </div>
        </CardContent>
      </Card>
      
      <Card className="border-0 shadow-md bg-gradient-to-br from-purple-50 to-violet-50">
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-purple-700">פרויקטים פעילים</p>
              <p className="text-2xl font-bold text-purple-900">{activeProjects}</p>
            </div>
            <Calendar className="h-8 w-8 text-purple-600" />
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default ProjectsStats;
