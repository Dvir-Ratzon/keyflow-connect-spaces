import React from 'react';
import { TableCell, TableRow } from '@/components/ui/table';
import { Progress } from '@/components/ui/progress';
import { ChevronUp, ChevronDown } from 'lucide-react';
import { StatisticsTableData, StatisticsFilters } from '@/types/statistics';

interface StatisticsTableRowProps {
  data: StatisticsTableData;
  filters: StatisticsFilters;
}

const StatisticsTableRow: React.FC<StatisticsTableRowProps> = ({ data, filters }) => {
  const formatValue = (value: number, type: string) => {
    if (type === 'completed_requests_percentage') {
      return `${value}%`;
    }
    return value.toLocaleString('he-IL');
  };

  const formatChange = (percentage: number) => {
    const isPositive = percentage > 0;
    const isNegative = percentage < 0;
    
    return (
      <div className={`flex items-center gap-1 ${
        isPositive ? 'text-green-600' : isNegative ? 'text-red-600' : 'text-gray-600'
      }`}>
        {isPositive && <ChevronUp className="h-3 w-3" />}
        {isNegative && <ChevronDown className="h-3 w-3" />}
        <span className="text-sm font-medium">
          {percentage > 0 ? '+' : ''}{percentage}%
        </span>
      </div>
    );
  };

  return (
    <TableRow className="hover:bg-gray-50">
      {filters.visibleColumns.includes('metricName') && (
        <TableCell className="text-right">
          <div className="flex flex-row-reverse items-center gap-2 justify-end min-h-[32px]">
            <span className="text-xl flex-shrink-0">{data.icon || ''}</span>
            <span className="font-medium whitespace-nowrap">{data.metricName || ''}</span>
          </div>
        </TableCell>
      )}
      
      {filters.visibleColumns.includes('currentValue') && (
        <TableCell className="text-right">
          <div className="font-semibold text-lg" style={{ color: data.color }}>
            {formatValue(data.currentValue, data.metricType)}
          </div>
          {data.metricType === 'completed_requests_percentage' && (
            <Progress value={data.currentValue} className="mt-1 h-2" />
          )}
        </TableCell>
      )}
      
      {filters.visibleColumns.includes('changePercentage') && (
        <TableCell className="text-right">
          {formatChange(data.changePercentage)}
        </TableCell>
      )}
      
      {filters.visibleColumns.includes('relatedProject') && (
        <TableCell className="text-right">
          <span className="text-sm text-gray-600">
            {data.relatedProject || 'כל הפרויקטים'}
          </span>
        </TableCell>
      )}
    </TableRow>
  );
};

export default StatisticsTableRow;
