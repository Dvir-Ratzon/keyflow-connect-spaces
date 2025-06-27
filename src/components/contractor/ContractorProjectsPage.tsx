
import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Skeleton } from '@/components/ui/skeleton';
import { Plus, Eye, Edit, Trash2, Copy, Check, Search, Building2, Users, Calendar, Filter, SortAsc, SortDesc } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { useContractorProjectsWithStats, useDeleteProject, ProjectWithStats } from '@/hooks/useContractorProjectsWithStats';
import CreateProjectDialog from '@/components/dialogs/CreateProjectDialog';
import EditProjectDialog from '@/components/dialogs/EditProjectDialog';
import DeleteProjectDialog from '@/components/dialogs/DeleteProjectDialog';
import { toast } from 'sonner';

const ContractorProjectsPage: React.FC = () => {
  const { profile } = useAuth();
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState<'name' | 'start_date' | 'tenants_count'>('start_date');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [selectedProject, setSelectedProject] = useState<ProjectWithStats | null>(null);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  const { data: projects = [], isLoading, error, refetch } = useContractorProjectsWithStats(profile?.id);
  const deleteProject = useDeleteProject();

  // Filtering and sorting logic
  const filtered = projects.filter(p => 
    p.name.toLowerCase().includes(search.toLowerCase()) ||
    p.address.toLowerCase().includes(search.toLowerCase())
  );
  
  const sorted = [...filtered].sort((a, b) => {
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

  const handleEdit = (project: ProjectWithStats) => {
    setSelectedProject(project);
    setEditDialogOpen(true);
  };

  const handleDelete = (project: ProjectWithStats) => {
    setSelectedProject(project);
    setDeleteDialogOpen(true);
  };

  const confirmDelete = async () => {
    if (selectedProject) {
      try {
        await deleteProject.mutateAsync(selectedProject.id);
        setDeleteDialogOpen(false);
        setSelectedProject(null);
      } catch (error) {
        console.error('Error deleting project:', error);
      }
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

  if (error) {
    return (
      <div dir="rtl" className="p-6 max-w-7xl mx-auto">
        <Card className="border-red-200 bg-red-50">
          <CardContent className="p-8 text-center">
            <div className="text-red-600 mb-4">
              <Building2 className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <h3 className="text-lg font-semibold mb-2">שגיאה בטעינת הנתונים</h3>
              <p className="text-sm text-red-500 mb-4">לא ניתן לטעון את רשימת הפרויקטים</p>
            </div>
            <Button 
              onClick={() => refetch()} 
              variant="outline" 
              className="border-red-300 text-red-700 hover:bg-red-100"
            >
              נסה שוב
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div dir="rtl" className="p-6 max-w-7xl mx-auto space-y-6">
      {/* Header Section */}
      <div className="bg-gradient-to-l from-blue-50 to-indigo-50 rounded-xl p-6 border border-blue-100">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2 flex items-center gap-3">
              <Building2 className="h-8 w-8 text-blue-600" />
              הפרויקטים שלי
            </h1>
            <p className="text-gray-600">נהל את כל הפרויקטים שלך במקום אחד</p>
          </div>
          
          <div className="flex flex-col sm:flex-row gap-3 lg:min-w-96">
            <div className="relative flex-1">
              <Search className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
              <Input
                type="text"
                placeholder="חפש פרויקט או כתובת..."
                value={search}
                onChange={e => setSearch(e.target.value)}
                className="pr-10 bg-white border-gray-200 focus:border-blue-400 focus:ring-blue-400 text-right"
              />
            </div>
            <Button 
              className="gap-2 bg-blue-600 hover:bg-blue-700 shadow-md transition-all duration-200 hover:shadow-lg" 
              onClick={() => setCreateDialogOpen(true)}
            >
              <Plus className="h-4 w-4" />
              פרויקט חדש
            </Button>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      {!isLoading && projects.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card className="border-0 shadow-md bg-gradient-to-br from-green-50 to-emerald-50">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-green-700">סה"כ פרויקטים</p>
                  <p className="text-2xl font-bold text-green-900">{projects.length}</p>
                </div>
                <Building2 className="h-8 w-8 text-green-600" />
              </div>
            </CardContent>
          </Card>
          
          <Card className="border-0 shadow-md bg-gradient-to-br from-blue-50 to-cyan-50">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-blue-700">סה"כ דיירים</p>
                  <p className="text-2xl font-bold text-blue-900">
                    {projects.reduce((sum, p) => sum + p.tenants_count, 0)}
                  </p>
                </div>
                <Users className="h-8 w-8 text-blue-600" />
              </div>
            </CardContent>
          </Card>
          
          <Card className="border-0 shadow-md bg-gradient-to-br from-purple-50 to-violet-50">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-purple-700">פרויקטים פעילים</p>
                  <p className="text-2xl font-bold text-purple-900">
                    {projects.filter(p => p.status === 'active').length}
                  </p>
                </div>
                <Calendar className="h-8 w-8 text-purple-600" />
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      <CreateProjectDialog
        open={createDialogOpen}
        onOpenChange={setCreateDialogOpen}
        onProjectCreated={() => {
          setCreateDialogOpen(false);
          refetch();
        }}
      />

      <EditProjectDialog
        open={editDialogOpen}
        onOpenChange={setEditDialogOpen}
        project={selectedProject}
      />

      <DeleteProjectDialog
        open={deleteDialogOpen}
        onOpenChange={setDeleteDialogOpen}
        project={selectedProject}
        onConfirm={confirmDelete}
        isDeleting={deleteProject.isPending}
      />

      {/* Loading state */}
      {isLoading && (
        <Card className="border-0 shadow-md">
          <CardHeader>
            <CardTitle className="text-right">טוען פרויקטים...</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {Array.from({ length: 4 }).map((_, i) => (
                <Card key={i} className="animate-pulse">
                  <CardContent className="p-4">
                    <div className="flex justify-between items-center mb-3">
                      <Skeleton className="h-6 w-32" />
                      <Skeleton className="h-6 w-16" />
                    </div>
                    <div className="space-y-2">
                      <Skeleton className="h-4 w-3/4" />
                      <Skeleton className="h-4 w-1/2" />
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Empty state */}
      {!isLoading && projects.length === 0 && (
        <Card className="border-0 shadow-md">
          <CardContent className="text-center py-16">
            <Building2 className="mx-auto h-16 w-16 text-gray-300 mb-6" />
            <h3 className="text-xl font-semibold text-gray-900 mb-3">
              עדיין אין פרויקטים
            </h3>
            <p className="text-gray-500 mb-8 max-w-md mx-auto">
              התחל לנהל את הפרויקטים שלך ויצור את הפרויקט הראשון
            </p>
            <Button 
              onClick={() => setCreateDialogOpen(true)} 
              className="bg-blue-600 hover:bg-blue-700 gap-2 px-6 py-3 text-base"
            >
              <Plus className="h-5 w-5" />
              צור פרויקט ראשון
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Projects table */}
      {!isLoading && sorted.length > 0 && (
        <Card className="border-0 shadow-md">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="text-right flex items-center gap-2">
                <Filter className="h-5 w-5 text-gray-500" />
                רשימת הפרויקטים ({sorted.length})
              </CardTitle>
              {search && (
                <Badge variant="outline" className="text-blue-600 border-blue-200">
                  מסונן: {filtered.length} מתוך {projects.length}
                </Badge>
              )}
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
                            onClick={() => handleEdit(project)}
                            className="h-8 w-8 p-0 hover:bg-yellow-100 hover:text-yellow-600 transition-colors"
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button 
                            size="sm" 
                            variant="ghost" 
                            title="מחיקה" 
                            onClick={() => handleDelete(project)}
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
      )}
    </div>
  );
};

export default ContractorProjectsPage;
