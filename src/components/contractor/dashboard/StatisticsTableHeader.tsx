
import React from 'react';
import { TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { ChevronUp, ChevronDown } from 'lucide-react';
import { StatisticsFilters, StatisticsSort } from '@/types/statistics';

interface StatisticsTableHeaderProps {
  filters: StatisticsFilters;
  sort: StatisticsSort;
  onSort: (column: string) => void;
}

const COLUMN_HEADERS = {
  metricName: 'סוג סטטיסטיקה',
  currentValue: 'ערך נוכחי',
  changePercentage: 'שינוי מהתקופה הקודמת',
  status: 'סטטוס',
  relatedProject: 'פרויקט קשור',
  lastUpdated: 'עודכן לאחרונה'
};

const SORTABLE_COLUMNS = ['currentValue', 'changePercentage', 'status', 'lastUpdated'];

const StatisticsTableHeader: React.FC<StatisticsTableHeaderProps> = ({
  filters,
  sort,
  onSort
}) => {
  const renderSortButton = (columnKey: string, label: string) => {
    const isSortable = SORTABLE_COLUMNS.includes(columnKey);
    const isActive = sort.column === columnKey;

    if (!isSortable) {
      return <span className="text-sm font-medium">{label}</span>;
    }

    return (
      <Button
        variant="ghost"
        className="h-auto p-0 font-medium text-sm hover:bg-transparent"
        onClick={() => onSort(columnKey)}
      >
        <span>{label}</span>
        {isActive && (
          sort.order === 'asc' ? 
          <ChevronUp className="mr-1 h-3 w-3" /> : 
          <ChevronDown className="mr-1 h-3 w-3" />
        )}
      </Button>
    );
  };

  return (
    <TableHeader>
      <TableRow>
        {Object.entries(COLUMN_HEADERS).map(([key, label]) => {
          if (!filters.visibleColumns.includes(key)) return null;
          
          return (
            <TableHead key={key} className="text-right">
              {renderSortButton(key, label)}
            </TableHead>
          );
        })}
      </TableRow>
    </TableHeader>
  );
};

export default StatisticsTableHeader;
