
import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Eye, Edit, Trash2, Copy, Check, Filter, SortAsc, SortDesc, Building2, Users } from 'lucide-react';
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

  const getStatusBadge = (status: string) => {
    const statusConfig: Record<string, { text: string; className: string }> = {
      planning: { text: 'תכנון', className: 'bg-yellow-100 text-yellow-800 border-yellow-200' },
      active: { text: 'פעיל', className: 'bg-green-100 text-green-800 border-green-200' },
      completed: { text: 'הושלם', className: 'bg-blue-100 text-blue-800 border-blue-200' },
      paused: { text: 'מושהה', className: 'bg-gray-100 text-gray-800 border-gray-200' }
    };
    
    const config = statusConfig[status] || { text: status, className: 'bg-gray-100 text-gray-800 border-gray-200' };
    return (
      <Badge className={`${config.className} border font-medium`}>
        {config.text}
      </Badge>
    );
  };

  return (
    <Card className="border-0 shadow-md">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-right flex items-center gap-2">
            <Filter className="h-5 w-5 text-gray-500" />
            רשימת הפרויקטים ({sorted.length})
          </CardTitle>
        </div>
      </CardHeader>
      <CardContent className="p-0">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="bg-gray-50/50">
                <TableHead 
                  className="cursor-pointer text-right font-bold px-6 py-4 hover:bg-gray-100 transition-colors" 
                  onClick={() => handleSort('name')}
                >
                  <div className="flex items-center gap-2 justify-end">
                    שם הפרויקט
                    {sortBy === 'name' && (
                      sortOrder === 'asc' ? <SortAsc className="h-4 w-4" /> : <SortDesc className="h-4 w-4" />
                    )}
                  </div>
                </TableHead>
                <TableHead 
                  className="cursor-pointer text-center px-6 py-4 hover:bg-gray-100 transition-colors" 
                  onClick={() => handleSort('start_date')}
                >
                  <div className="flex items-center gap-2 justify-center">
                    תאריך התחלה
                    {sortBy === 'start_date' && (
                      sortOrder === 'asc' ? <SortAsc className="h-4 w-4" /> : <SortDesc className="h-4 w-4" />
                    )}
                  </div>
                </TableHead>
                <TableHead className="text-center px-6 py-4">כתובת</TableHead>
                <TableHead 
                  className="cursor-pointer text-center px-6 py-4 hover:bg-gray-100 transition-colors" 
                  onClick={() => handleSort('tenants_count')}
                >
                  <div className="flex items-center gap-2 justify-center">
                    דיירים
                    {sortBy === 'tenants_count' && (
                      sortOrder === 'asc' ? <SortAsc className="h-4 w-4" /> : <SortDesc className="h-4 w-4" />
                    )}
                  </div>
                </TableHead>
                <TableHead className="text-center px-6 py-4">סטטוס</TableHead>
                <TableHead className="text-center px-6 py-4">קוד פרויקט</TableHead>
                <TableHead className="text-center px-6 py-4">פעולות</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {sorted.map((project, index) => (
                <TableRow 
                  key={project.id} 
                  className={`hover:bg-gray-50/50 transition-colors ${
                    index % 2 === 0 ? 'bg-white' : 'bg-gray-50/30'
                  }`}
                >
                  <TableCell className="font-bold text-right px-6 py-4">
                    <div className="flex items-center gap-3 justify-end">
                      <div>
                        <div className="font-semibold text-gray-900">{project.name}</div>
                        <div className="text-xs text-gray-500">
                          {project.total_requests} קריאות שירות
                        </div>
                      </div>
                      <Building2 className="h-5 w-5 text-gray-400" />
                    </div>
                  </TableCell>
                  <TableCell className="text-center px-6 py-4 text-gray-600">
                    {formatDate(project.start_date)}
                  </TableCell>
                  <TableCell className="text-center px-6 py-4 text-gray-600 max-w-48 truncate">
                    {project.address}
                  </TableCell>
                  <TableCell className="text-center px-6 py-4">
                    <div className="flex items-center justify-center gap-1">
                      <Users className="h-4 w-4 text-gray-400" />
                      <span className="font-medium">{project.tenants_count}</span>
                    </div>
                  </TableCell>
                  <TableCell className="text-center px-6 py-4">
                    {getStatusBadge(project.status)}
                  </TableCell>
                  <TableCell className="text-center px-6 py-4">
                    <div className="flex items-center justify-center gap-2">
                      <div className="font-mono text-sm bg-gray-100 border rounded-md px-3 py-2 tracking-wider">
                        {project.active_code || '------'}
                      </div>
                      {project.active_code && (
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => copyProjectCode(project.active_code!)}
                          className="h-8 w-8 p-0 hover:bg-blue-100 transition-colors"
                          title="העתק קוד"
                        >
                          {copiedCode === project.active_code ? (
                            <Check className="h-4 w-4 text-green-600" />
                          ) : (
                            <Copy className="h-4 w-4 text-gray-500" />
                          )}
                        </Button>
                      )}
                    </div>
                  </TableCell>
                  <TableCell className="text-center px-6 py-4">
                    <div className="flex items-center justify-center gap-1">
                      <Button 
                        size="sm" 
                        variant="ghost" 
                        title="צפייה"
                        className="h-8 w-8 p-0 hover:bg-blue-100 hover:text-blue-600 transition-colors"
                      >
                        <Eye className="h-4 w-4" />
                      </Button>
                      <Button 
                        size="sm" 
                        variant="ghost" 
                        title="עריכה" 
                        onClick={() => onEdit(project)}
                        className="h-8 w-8 p-0 hover:bg-yellow-100 hover:text-yellow-600 transition-colors"
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button 
                        size="sm" 
                        variant="ghost" 
                        title="מחיקה" 
                        onClick={() => onDelete(project)}
                        className="h-8 w-8 p-0 hover:bg-red-100 hover:text-red-600 transition-colors"
                      >
                        <Trash2 className="h-4 w-4" />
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
