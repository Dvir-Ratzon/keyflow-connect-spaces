
import React, { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Edit, Trash2, Copy, Check, Building2, Users } from 'lucide-react';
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
    <div dir="rtl" className="max-w-7xl mx-auto px-4 sm:px-6">
      <Card className="border-0 shadow-md">
        <div className="flex items-center justify-between px-6 pt-6 pb-4">
          <h2 className="text-xl font-bold flex items-center gap-2">
            <Building2 className="h-5 w-5 text-blue-600" />
            רשימת הפרויקטים ({projects.length})
          </h2>
        </div>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="bg-gray-50/50">
                <TableHead 
                  className="cursor-pointer text-right font-bold hover:bg-gray-100 transition-colors px-6 py-4" 
                  onClick={() => handleSort('name')}
                >
                  שם הפרויקט
                </TableHead>
                <TableHead className="text-right px-6 py-4">
                  כתובת
                </TableHead>
                <TableHead 
                  className="cursor-pointer text-center hover:bg-gray-100 transition-colors px-6 py-4" 
                  onClick={() => handleSort('start_date')}
                >
                  תאריך התחלה
                </TableHead>
                <TableHead 
                  className="cursor-pointer text-center hover:bg-gray-100 transition-colors px-6 py-4" 
                  onClick={() => handleSort('tenants_count')}
                >
                  דיירים
                </TableHead>
                <TableHead className="text-center px-6 py-4">
                  קוד פרויקט
                </TableHead>
                <TableHead className="text-center px-6 py-4">
                  פעולות
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {sorted.map((project, index) => (
                <TableRow 
                  key={project.id} 
                  className={`hover:bg-gray-50/50 transition-all duration-200 ${
                    index % 2 === 0 ? 'bg-white' : 'bg-gray-50/30'
                  }`}
                >
                  <TableCell className="text-right px-6 py-4">
                    <div className="font-semibold text-gray-900 flex items-center gap-2 justify-end">
                      <span>{project.name}</span>
                      <Building2 className="h-4 w-4 text-gray-400" />
                    </div>
                  </TableCell>
                  <TableCell className="text-right px-6 py-4">
                    <div className="text-gray-600 text-sm">{project.address}</div>
                  </TableCell>
                  <TableCell className="text-center px-6 py-4">
                    <span className="text-gray-600 text-sm">
                      {formatDate(project.start_date)}
                    </span>
                  </TableCell>
                  <TableCell className="text-center px-6 py-4">
                    <div className="flex items-center justify-center gap-1">
                      <span className="font-semibold text-gray-900 text-sm">{project.tenants_count}</span>
                      <Users className="h-4 w-4 text-gray-400" />
                    </div>
                  </TableCell>
                  <TableCell className="text-center px-6 py-4">
                    <div className="flex items-center justify-center gap-1">
                      <div className="font-mono text-sm bg-gray-100 border rounded px-2 py-1 text-gray-700">
                        {project.active_code || '------'}
                      </div>
                      {project.active_code && (
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => copyProjectCode(project.active_code!)}
                          className="h-8 w-8 p-0 hover:bg-blue-100 text-blue-600"
                          title="העתק קוד"
                        >
                          {copiedCode === project.active_code ? (
                            <Check className="h-4 w-4 text-green-600" />
                          ) : (
                            <Copy className="h-4 w-4" />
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
                        title="עריכה" 
                        onClick={() => onEdit(project)}
                        className="h-8 w-8 p-0 hover:bg-blue-100 text-blue-600"
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button 
                        size="sm" 
                        variant="ghost" 
                        title="מחיקה" 
                        onClick={() => onDelete(project)}
                        className="h-8 w-8 p-0 hover:bg-red-100 text-red-600"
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
      </Card>
    </div>
  );
};

export default ProjectsTable;
