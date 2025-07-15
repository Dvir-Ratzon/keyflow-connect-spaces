
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Table, TableBody } from '@/components/ui/table';
import { Skeleton } from '@/components/ui/skeleton';
import { RefreshCw, BarChart3 } from 'lucide-react';
import { useStatisticsTable } from '@/hooks/useStatisticsTable';
import { useContractorProjects } from '@/hooks/useContractorProjects';
import StatisticsTableFilters from './StatisticsTableFilters';
import StatisticsTableSettings from './StatisticsTableSettings';
import StatisticsTableHeader from './StatisticsTableHeader';
import StatisticsTableRow from './StatisticsTableRow';

interface StatisticsTableProps {
  contractorId?: string;
}

const StatisticsTable: React.FC<StatisticsTableProps> = React.memo(({ contractorId }) => {
  const { data: projects = [] } = useContractorProjects(contractorId);
  const {
    statistics,
    filters,
    sort,
    isLoading,
    error,
    updateFilters,
    updateSort,
    resetColumnPreferences,
    refetch
  } = useStatisticsTable(contractorId);

  if (error) {
    return (
      <Card className="shadow-sm border-gray-200">
        <CardContent className="p-6">
          <div className="text-center py-8" dir="rtl">
            <p className="text-red-600 mb-4">שגיאה בטעינת הנתונים</p>
            <Button onClick={() => refetch()} variant="outline">
              נסה שוב
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="shadow-sm border-gray-200" dir="rtl">
      <CardHeader className="pb-4 border-b border-gray-100">
        <div className="flex items-center justify-between">
          <CardTitle className="text-xl font-semibold text-gray-900 flex items-center gap-2">
            <BarChart3 className="h-5 w-5 text-blue-600" />
            טבלת סטטיסטיקות
          </CardTitle>
          <div className="flex items-center gap-2">
            <StatisticsTableSettings
              filters={filters}
              onFiltersChange={updateFilters}
              onResetColumns={resetColumnPreferences}
            />
            <Button
              variant="outline"
              size="sm"
              onClick={() => refetch()}
              disabled={isLoading}
              className="flex items-center gap-2"
            >
              <RefreshCw className={`h-4 w-4 ${isLoading ? 'animate-spin' : ''}`} />
              רענן
            </Button>
          </div>
        </div>
      </CardHeader>
      
      <CardContent className="p-6">
        <StatisticsTableFilters
          filters={filters}
          projects={projects}
          onFiltersChange={updateFilters}
        />
        
        <div className="border rounded-lg overflow-hidden">
          <div className="max-h-96 overflow-y-auto">
            <Table>
              <StatisticsTableHeader
                filters={filters}
                sort={sort}
                onSort={updateSort}
              />
              <TableBody>
                {isLoading ? (
                  // Loading skeleton
                  Array.from({ length: 5 }).map((_, index) => (
                    <tr key={index}>
                      {filters.visibleColumns.map((_, colIndex) => (
                        <td key={colIndex} className="p-4">
                          <Skeleton className="h-6 w-full" />
                        </td>
                      ))}
                    </tr>
                  ))
                ) : (
                  statistics.map((data) => (
                    <StatisticsTableRow
                      key={data.id}
                      data={data}
                      filters={filters}
                    />
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </div>
        
        {!isLoading && statistics.length === 0 && (
          <div className="text-center py-8 text-gray-500" dir="rtl">
            <p>אין נתונים להצגה</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
});

StatisticsTable.displayName = 'StatisticsTable';

export default StatisticsTable;
