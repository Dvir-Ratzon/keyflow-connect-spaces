
import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Edit, Trash2, Copy, Check, Filter, SortAsc, SortDesc, Building2, Users } from 'lucide-react';
import { ProjectWithStats } from '@/hooks/useContractorProjectsWithStats';
import { toast } from 'sonner';

interface ProjectsTableProps {
  projects: ProjectWithStats[];
  onEdit: (project: ProjectWithStats) => void;
  onDelete: (project: ProjectWithStats) => void;
}

const ProjectsTable: React.FC<ProjectsTableProps> = ({ projects, onEdit, onDelete }) => {
  const [sortBy, setSortBy] = useState<'name' | 'start_date' | 'tenants_count'>('start_date');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  const sorted = [...projects].sort((a, b) => {
    let aVal = a[sortBy];
    let bVal = b[sortBy];
    
    if (sortBy === 'name') {
      aVal = aVal.toString().toLowerCase();
      bVal = bVal.toString().toLowerCase();
    }
    
    if (aVal < bVal) return sortOrder === 'asc' ? -1 : 1;
    if (aVal > bVal) return sortOrder === 'asc' ? 1 : -1;
    return 0;
  });

  const handleSort = (column: 'name' | 'start_date' | 'tenants_count') => {
    if (sortBy === column) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(column);
      setSortOrder('asc');
    }
  };

  const copyProjectCode = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedCode(code);
      toast.success('קוד הפרויקט הועתק ללוח');
      setTimeout(() => setCopiedCode(null), 2000);
    } catch (error) {
      toast.error('שגיאה בהעתקת הקוד');
    }
  };

  const formatDate = (dateString: string | null) => {
    if (!dateString) return '-';
    try {
      return new Date(dateString).toLocaleDateString('he-IL');
    } catch {
      return '-';
    }
  };

  return (
    <div className="w-full" dir="rtl">
      <Card className="border-0 shadow-md w-full">
        <CardHeader className="px-6">
          <div className="flex items-center justify-between">
            <CardTitle className="text-right flex items-center gap-2">
              <Filter className="h-5 w-5 text-gray-500" />
              רשימת הפרויקטים ({projects.length})
            </CardTitle>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <div className="w-full overflow-x-auto">
            <Table className="w-full table-fixed min-w-full" dir="rtl">
              <colgroup>
                <col className="w-[30%]" />
                <col className="w-[25%]" />
                <col className="w-[15%]" />
                <col className="w-[10%]" />
                <col className="w-[12%]" />
                <col className="w-[8%]" />
              </colgroup>
              <TableHeader>
                <TableRow className="bg-gray-50/50 border-b">
                  <TableHead 
                    className="cursor-pointer text-right font-bold hover:bg-gray-100 transition-colors px-4 py-3 border-r border-gray-200/50" 
                    onClick={() => handleSort('name')}
                  >
                    <div className="flex items-center gap-2 justify-end">
                      <div className="flex items-center gap-2">
                        {sortBy === 'name' && (
                          sortOrder === 'asc' ? <SortAsc className="h-4 w-4" /> : <SortDesc className="h-4 w-4" />
                        )}
                        שם הפרויקט
                      </div>
                    </div>
                  </TableHead>
                  <TableHead className="text-right px-3 py-3 border-r border-gray-200/50">
                    כתובת
                  </TableHead>
                  <TableHead 
                    className="cursor-pointer text-right hover:bg-gray-100 transition-colors px-2 py-3 border-r border-gray-200/50" 
                    onClick={() => handleSort('start_date')}
                  >
                    <div className="flex items-center gap-2 justify-end">
                      {sortBy === 'start_date' && (
                        sortOrder === 'asc' ? <SortAsc className="h-4 w-4" /> : <SortDesc className="h-4 w-4" />
                      )}
                      תאריך התחלה
                    </div>
                  </TableHead>
                  <TableHead 
                    className="cursor-pointer text-right hover:bg-gray-100 transition-colors px-1 py-3 border-r border-gray-200/50" 
                    onClick={() => handleSort('tenants_count')}
                  >
                    <div className="flex items-center gap-1 justify-end">
                      {sortBy === 'tenants_count' && (
                        sortOrder === 'asc' ? <SortAsc className="h-4 w-4" /> : <SortDesc className="h-4 w-4" />
                      )}
                      דיירים
                    </div>
                  </TableHead>
                  <TableHead className="text-right px-2 py-3 border-r border-gray-200/50">
                    קוד פרויקט
                  </TableHead>
                  <TableHead className="text-right px-1 py-3">
                    פעולות
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {sorted.map((project, index) => (
                  <TableRow 
                    key={project.id} 
                    className={`hover:bg-gray-50/50 transition-colors border-b ${
                      index % 2 === 0 ? 'bg-white' : 'bg-gray-50/30'
                    }`}
                  >
                    <TableCell className="text-right px-4 py-3 border-r border-gray-200/30">
                      <div className="font-semibold text-gray-900 flex items-center gap-2 justify-end">
                        <div className="flex flex-col items-end">
                          <span className="text-sm leading-tight truncate max-w-full">{project.name}</span>
                        </div>
                        <Building2 className="h-4 w-4 text-gray-400 flex-shrink-0" />
                      </div>
                    </TableCell>
                    <TableCell className="text-right px-3 py-3 border-r border-gray-200/30">
                      <div className="text-gray-600 text-xs leading-relaxed truncate text-right" title={project.address}>
                        {project.address}
                      </div>
                    </TableCell>
                    <TableCell className="text-right px-2 py-3 border-r border-gray-200/30">
                      <span className="text-gray-600 text-xs font-medium">
                        {formatDate(project.start_date)}
                      </span>
                    </TableCell>
                    <TableCell className="text-right px-1 py-3 border-r border-gray-200/30">
                      <div className="flex items-center justify-end gap-1">
                        <span className="font-semibold text-gray-900 text-xs">{project.tenants_count}</span>
                        <Users className="h-3 w-3 text-gray-400" />
                      </div>
                    </TableCell>
                    <TableCell className="text-right px-2 py-3 border-r border-gray-200/30">
                      <div className="flex items-center justify-end gap-1">
                        <div className="font-mono text-xs bg-gray-100 border rounded px-2 py-1 text-gray-700 font-medium">
                          {project.active_code || '------'}
                        </div>
                        {project.active_code && (
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => copyProjectCode(project.active_code!)}
                            className="h-6 w-6 p-0 hover:bg-blue-100 rounded"
                            title="העתק קוד"
                          >
                            {copiedCode === project.active_code ? (
                              <Check className="h-3 w-3 text-green-600" />
                            ) : (
                              <Copy className="h-3 w-3 text-gray-500" />
                            )}
                          </Button>
                        )}
                      </div>
                    </TableCell>
                    <TableCell className="text-right px-1 py-3">
                      <div className="flex items-center justify-end gap-0.5">
                        <Button 
                          size="sm" 
                          variant="ghost" 
                          title="עריכה" 
                          onClick={() => onEdit(project)}
                          className="h-6 w-6 p-0 hover:bg-yellow-100 hover:text-yellow-600 rounded"
                        >
                          <Edit className="h-3 w-3" />
                        </Button>
                        <Button 
                          size="sm" 
                          variant="ghost" 
                          title="מחיקה" 
                          onClick={() => onDelete(project)}
                          className="h-6 w-6 p-0 hover:bg-red-100 hover:text-red-600 rounded"
                        >
                          <Trash2 className="h-3 w-3" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default ProjectsTable;
