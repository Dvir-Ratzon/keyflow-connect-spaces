
import React from 'react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { StatisticsFilters } from '@/types/statistics';

interface StatisticsTableFiltersProps {
  filters: StatisticsFilters;
  projects: Array<{ id: string; name: string }>;
  onFiltersChange: (filters: Partial<StatisticsFilters>) => void;
}

const StatisticsTableFilters: React.FC<StatisticsTableFiltersProps> = ({
  filters,
  projects,
  onFiltersChange
}) => {
  return (
    <div className="flex flex-wrap gap-4 mb-4" dir="rtl">
      <div className="flex flex-col gap-2">
        <label className="text-sm font-medium text-gray-700">תקופה</label>
        <Select
          value={filters.period}
          onValueChange={(value: 'week' | 'month' | 'year') => 
            onFiltersChange({ period: value })
          }
        >
          <SelectTrigger className="w-32">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="week">השבוע</SelectItem>
            <SelectItem value="month">החודש</SelectItem>
            <SelectItem value="year">השנה</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="flex flex-col gap-2">
        <label className="text-sm font-medium text-gray-700">פרויקט</label>
        <Select
          value={filters.selectedProject || 'all'}
          onValueChange={(value) => 
            onFiltersChange({ selectedProject: value === 'all' ? null : value })
          }
        >
          <SelectTrigger className="w-48">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">כל הפרויקטים</SelectItem>
            {projects.map(project => (
              <SelectItem key={project.id} value={project.id}>
                {project.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    </div>
  );
};

export default StatisticsTableFilters;
