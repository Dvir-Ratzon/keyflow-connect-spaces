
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

  const statsData = [
    {
      title: 'סה"כ פרויקטים',
      value: totalProjects,
      icon: Building2,
      color: 'text-green-700',
      bgColor: 'bg-gradient-to-br from-green-50 to-emerald-50'
    },
    {
      title: 'סה"כ דיירים',
      value: totalTenants,
      icon: Users,
      color: 'text-blue-700',
      bgColor: 'bg-gradient-to-br from-blue-50 to-cyan-50'
    },
    {
      title: 'פרויקטים פעילים',
      value: activeProjects,
      icon: Calendar,
      color: 'text-purple-700',
      bgColor: 'bg-gradient-to-br from-purple-50 to-violet-50'
    }
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      {statsData.map((stat, index) => {
        const Icon = stat.icon;
        return (
          <Card key={index} className="border-0 shadow-md hover:shadow-lg transition-shadow duration-200" style={{ background: stat.bgColor }}>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div className="text-right">
                  <p className={`text-sm font-medium ${stat.color} mb-1`}>{stat.title}</p>
                  <p className={`text-2xl font-bold ${stat.color.replace('700', '900')}`}>{stat.value}</p>
                </div>
                <div className={stat.color}>
                  <Icon className="h-8 w-8" />
                </div>
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
};

export default ProjectsStats;
