
import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Edit, Trash2, Copy, Check, Filter, SortAsc, SortDesc, Users } from 'lucide-react';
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
    <Card className="border-0 shadow-md">
      <CardHeader>
        <CardTitle className="text-right flex items-center gap-2">
          <Filter className="h-5 w-5 text-gray-500" />
          רשימת הפרויקטים ({sorted.length})
        </CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        <div className="overflow-x-auto">
          <Table className="w-full" style={{ tableLayout: 'fixed' }}>
            <TableHeader>
              <TableRow className="bg-gray-50/50 border-b">
                <TableHead 
                  className="cursor-pointer !text-right !font-bold !px-4 !py-3 hover:bg-gray-100 transition-colors w-[30%]" 
                  onClick={() => handleSort('name')}
                  style={{ textAlign: 'right' }}
                >
                  <div className="flex items-center gap-2 justify-end">
                    שם הפרויקט
                    {sortBy === 'name' && (
                      sortOrder === 'asc' ? <SortAsc className="h-4 w-4" /> : <SortDesc className="h-4 w-4" />
                    )}
                  </div>
                </TableHead>
                <TableHead 
                  className="!text-center !font-bold !px-3 !py-3 w-[24%]"
                  style={{ textAlign: 'center' }}
                >
                  כתובת
                </TableHead>
                <TableHead 
                  className="cursor-pointer !text-center !font-bold !px-3 !py-3 hover:bg-gray-100 transition-colors w-[15%]" 
                  onClick={() => handleSort('start_date')}
                  style={{ textAlign: 'center' }}
                >
                  <div className="flex items-center gap-2 justify-center">
                    תאריך התחלה
                    {sortBy === 'start_date' && (
                      sortOrder === 'asc' ? <SortAsc className="h-4 w-4" /> : <SortDesc className="h-4 w-4" />
                    )}
                  </div>
                </TableHead>
                <TableHead 
                  className="cursor-pointer !text-center !font-bold !px-3 !py-3 hover:bg-gray-100 transition-colors w-[12%]" 
                  onClick={() => handleSort('tenants_count')}
                  style={{ textAlign: 'center' }}
                >
                  <div className="flex items-center gap-2 justify-center">
                    דיירים
                    {sortBy === 'tenants_count' && (
                      sortOrder === 'asc' ? <SortAsc className="h-4 w-4" /> : <SortDesc className="h-4 w-4" />
                    )}
                  </div>
                </TableHead>
                <TableHead 
                  className="!text-center !font-bold !px-3 !py-3 w-[12%]"
                  style={{ textAlign: 'center' }}
                >
                  קוד פרויקט
                </TableHead>
                <TableHead 
                  className="!text-center !font-bold !px-2 !py-3 w-[7%]"
                  style={{ textAlign: 'center' }}
                >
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
                  <TableCell 
                    className="!px-4 !py-3 !text-right align-top"
                    style={{ textAlign: 'right', padding: '12px 16px' }}
                  >
                    <div className="space-y-1">
                      <div className="font-semibold text-gray-900 text-sm leading-tight break-words">
                        {project.name}
                      </div>
                      <div className="text-xs text-gray-500">
                        {project.total_requests} קריאות שירות
                      </div>
                    </div>
                  </TableCell>
                  
                  <TableCell 
                    className="!px-3 !py-3 !text-center align-top"
                    style={{ textAlign: 'center', padding: '12px' }}
                  >
                    <div className="text-sm text-gray-600 leading-tight break-words overflow-hidden">
                      {project.address}
                    </div>
                  </TableCell>
                  
                  <TableCell 
                    className="!px-3 !py-3 !text-center align-middle"
                    style={{ textAlign: 'center', padding: '12px' }}
                  >
                    <span className="text-sm text-gray-600">
                      {formatDate(project.start_date)}
                    </span>
                  </TableCell>
                  
                  <TableCell 
                    className="!px-3 !py-3 !text-center align-middle"
                    style={{ textAlign: 'center', padding: '12px' }}
                  >
                    <div className="flex items-center justify-center gap-1">
                      <Users className="h-4 w-4 text-gray-400" />
                      <span className="font-medium text-sm">{project.tenants_count}</span>
                    </div>
                  </TableCell>
                  
                  <TableCell 
                    className="!px-3 !py-3 !text-center align-middle"
                    style={{ textAlign: 'center', padding: '12px' }}
                  >
                    <div className="flex items-center justify-center gap-1">
                      <div className="font-mono text-xs bg-gray-100 border rounded px-2 py-1 tracking-wider">
                        {project.active_code || '------'}
                      </div>
                      {project.active_code && (
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => copyProjectCode(project.active_code!)}
                          className="h-6 w-6 p-0 hover:bg-blue-100 transition-colors flex-shrink-0"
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
                  
                  <TableCell 
                    className="!px-2 !py-3 !text-center align-middle"
                    style={{ textAlign: 'center', padding: '12px 8px' }}
                  >
                    <div className="flex items-center justify-center gap-1">
                      <Button 
                        size="sm" 
                        variant="ghost" 
                        title="עריכה" 
                        onClick={() => onEdit(project)}
                        className="h-7 w-7 p-0 hover:bg-yellow-100 hover:text-yellow-600 transition-colors"
                      >
                        <Edit className="h-3.5 w-3.5" />
                      </Button>
                      <Button 
                        size="sm" 
                        variant="ghost" 
                        title="מחיקה" 
                        onClick={() => onDelete(project)}
                        className="h-7 w-7 p-0 hover:bg-red-100 hover:text-red-600 transition-colors"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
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
  );
};

export default ProjectsTable;
