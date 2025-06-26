
import React from 'react';
import { TableCell, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { ChevronUp, ChevronDown } from 'lucide-react';
import { StatisticsTableData, StatisticsFilters } from '@/types/statistics';
import { formatDistanceToNow } from 'date-fns';
import { he } from 'date-fns/locale';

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

  const formatChange = (percentage: number, status: string) => {
    const isPositive = status === 'positive';
    const isNegative = status === 'negative';
    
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

  const getStatusBadge = (status: string) => {
    const variants = {
      positive: { variant: 'default' as const, label: 'חיובי', color: 'bg-green-100 text-green-800' },
      negative: { variant: 'destructive' as const, label: 'שלילי', color: 'bg-red-100 text-red-800' },
      neutral: { variant: 'secondary' as const, label: 'ניטרלי', color: 'bg-gray-100 text-gray-800' }
    };

    const config = variants[status as keyof typeof variants] || variants.neutral;
    
    return (
      <Badge className={config.color}>
        {config.label}
      </Badge>
    );
  };

  const formatDate = (dateString: string) => {
    return formatDistanceToNow(new Date(dateString), { 
      addSuffix: true, 
      locale: he 
    });
  };

  return (
    <TableRow className="hover:bg-gray-50">
      {filters.visibleColumns.includes('metricName') && (
        <TableCell className="text-right">
          <div className="flex items-center gap-2 justify-end">
            <span className="font-medium">{data.metricName}</span>
            <span className="text-lg">{data.icon}</span>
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
          {formatChange(data.changePercentage, data.status)}
        </TableCell>
      )}
      
      {filters.visibleColumns.includes('status') && (
        <TableCell className="text-right">
          {getStatusBadge(data.status)}
        </TableCell>
      )}
      
      {filters.visibleColumns.includes('relatedProject') && (
        <TableCell className="text-right">
          <span className="text-sm text-gray-600">
            {data.relatedProject || 'כל הפרויקטים'}
          </span>
        </TableCell>
      )}
      
      {filters.visibleColumns.includes('lastUpdated') && (
        <TableCell className="text-right">
          <span className="text-sm text-gray-500">
            {formatDate(data.lastUpdated)}
          </span>
        </TableCell>
      )}
    </TableRow>
  );
};

export default StatisticsTableRow;
