
import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Skeleton } from '@/components/ui/skeleton';
import { Plus, Eye, Edit, Trash2, BarChart2 } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { useContractorProjectsWithStats, useDeleteProject, ProjectWithStats } from '@/hooks/useContractorProjectsWithStats';
import CreateProjectDialog from '@/components/dialogs/CreateProjectDialog';
<<<<<<< HEAD
import { Dialog, DialogContent } from '@/components/ui/dialog';

// Placeholder data type
interface ProjectRow {
  id: string;
  name: string;
  startDate: string;
  address: string;
  tenantsCount: number;
  stats: { handled: number; total: number };
}

const mockProjects: ProjectRow[] = [];
=======
import EditProjectDialog from '@/components/dialogs/EditProjectDialog';
import DeleteProjectDialog from '@/components/dialogs/DeleteProjectDialog';
import { toast } from 'sonner';
>>>>>>> 4cbaa2551b31c4a630de2e6fdaaf897867da35ea

const ContractorProjectsPage: React.FC = () => {
  const { profile } = useAuth();
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState<'name' | 'start_date' | 'tenants_count'>('start_date');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [selectedProject, setSelectedProject] = useState<ProjectWithStats | null>(null);

  const { data: projects = [], isLoading, error, refetch } = useContractorProjectsWithStats(profile?.id);
  const deleteProject = useDeleteProject();

  // Filtering and sorting logic
  const filtered = projects.filter(p => 
    p.name.toLowerCase().includes(search.toLowerCase())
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

  const formatDate = (dateString: string | null) => {
    if (!dateString) return '-';
    try {
      return new Date(dateString).toLocaleDateString('he-IL');
    } catch {
      return '-';
    }
  };

  const getStatusText = (status: string) => {
    const statusMap: Record<string, string> = {
      planning: 'תכנון',
      active: 'פעיל',
      completed: 'הושלם',
      paused: 'מושהה'
    };
    return statusMap[status] || status;
  };

  if (error) {
    return (
      <div dir="rtl" className="p-6 max-w-6xl mx-auto">
        <div className="text-center text-red-600 py-8">
          שגיאה בטעינת הנתונים
          <Button 
            onClick={() => refetch()} 
            variant="outline" 
            className="mr-4"
          >
            נסה שוב
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div dir="rtl" className="p-6 max-w-6xl mx-auto">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
        <h1 className="text-2xl font-bold text-right">הפרויקטים שלי</h1>
        <div className="flex gap-2 items-center w-full md:w-auto">
          <input
            type="text"
            placeholder="חפש לפי שם פרויקט..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="border rounded px-3 py-2 w-full md:w-64 text-right focus:outline-none focus:ring"
          />
          <Button className="gap-2 whitespace-nowrap" onClick={() => setCreateDialogOpen(true)}>
            <Plus className="h-4 w-4" />
            הוסף פרויקט חדש
          </Button>
        </div>
      </div>

      {/* Minimal test dialog */}
      <Dialog open={createDialogOpen} onOpenChange={setCreateDialogOpen}>
        <DialogContent>
          <div style={{ minHeight: 100, textAlign: 'center' }}>דיאלוג בדיקה</div>
        </DialogContent>
      </Dialog>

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
        <div className="overflow-x-auto">
          <Table className="min-w-[800px]">
            <TableHeader>
              <TableRow>
                <TableHead>שם הפרויקט</TableHead>
                <TableHead>תאריך התחלה</TableHead>
                <TableHead>כתובת</TableHead>
                <TableHead>סטטוס</TableHead>
                <TableHead>מספר דיירים</TableHead>
                <TableHead>סטטיסטיקה</TableHead>
                <TableHead>פעולות</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {Array.from({ length: 4 }).map((_, i) => (
                <TableRow key={i}>
                  {Array.from({ length: 7 }).map((_, j) => (
                    <TableCell key={j}><Skeleton className="h-6 w-full" /></TableCell>
                  ))}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      {/* Empty state */}
      {!isLoading && projects.length === 0 && (
        <div className="text-center text-gray-500 py-16">
          אין עדיין פרויקטים במערכת. לחץ על "הוסף פרויקט חדש" כדי להתחיל.
        </div>
      )}

      {/* Projects table */}
      {!isLoading && projects.length > 0 && (
        <div className="overflow-x-auto">
          <Table className="min-w-[800px]">
            <TableHeader>
              <TableRow>
                <TableHead
                  className="cursor-pointer text-right"
                  onClick={() => handleSort('name')}
                >
                  שם הפרויקט
                  {sortBy === 'name' && (
                    <span className="mr-1">{sortOrder === 'asc' ? '↑' : '↓'}</span>
                  )}
                </TableHead>
                <TableHead
                  className="cursor-pointer text-right"
                  onClick={() => handleSort('start_date')}
                >
                  תאריך התחלה
                  {sortBy === 'start_date' && (
                    <span className="mr-1">{sortOrder === 'asc' ? '↑' : '↓'}</span>
                  )}
                </TableHead>
                <TableHead className="text-right">כתובת</TableHead>
                <TableHead className="text-right">סטטוס</TableHead>
                <TableHead
                  className="cursor-pointer text-right"
                  onClick={() => handleSort('tenants_count')}
                >
                  מספר דיירים
                  {sortBy === 'tenants_count' && (
                    <span className="mr-1">{sortOrder === 'asc' ? '↑' : '↓'}</span>
                  )}
                </TableHead>
                <TableHead className="text-right">סטטיסטיקה</TableHead>
                <TableHead className="text-right">פעולות</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {sorted.map((project) => (
                <TableRow key={project.id}>
                  <TableCell className="font-medium text-right">{project.name}</TableCell>
                  <TableCell className="text-right">{formatDate(project.start_date)}</TableCell>
                  <TableCell className="text-right">{project.address}</TableCell>
                  <TableCell className="text-right">{getStatusText(project.status)}</TableCell>
                  <TableCell className="text-right">{project.tenants_count}</TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center gap-1 text-sm justify-end">
                      <span>{project.handled_requests}/{project.total_requests} קריאות טופלו</span>
                      <BarChart2 className="h-4 w-4 text-blue-500" />
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex gap-2 justify-end">
                      <Button size="icon" variant="ghost" title="צפייה">
                        <Eye className="h-4 w-4" />
                      </Button>
                      <Button 
                        size="icon" 
                        variant="ghost" 
                        title="עריכה"
                        onClick={() => handleEdit(project)}
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button 
                        size="icon" 
                        variant="ghost" 
                        title="מחיקה"
                        onClick={() => handleDelete(project)}
                      >
                        <Trash2 className="h-4 w-4 text-red-500" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
};

export default ContractorProjectsPage;
