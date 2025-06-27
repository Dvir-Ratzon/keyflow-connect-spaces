import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Skeleton } from '@/components/ui/skeleton';
import { Plus, Eye, Edit, Trash2, BarChart2 } from 'lucide-react';
import CreateProjectDialog from '@/components/dialogs/CreateProjectDialog';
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

const ContractorProjectsPage: React.FC = () => {
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState<'name' | 'startDate' | 'tenantsCount'>('startDate');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [projects, setProjects] = useState<ProjectRow[]>(mockProjects);
  const [createDialogOpen, setCreateDialogOpen] = useState(false);

  // Filtering and sorting logic (placeholder)
  const filtered = projects.filter(p => p.name.includes(search));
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
          // TODO: Refresh projects list here (fetch from server)
        }}
      />

      {/* Error state */}
      {error && (
        <div className="text-center text-red-600 py-8">שגיאה בטעינת הנתונים</div>
      )}

      {/* Loading state */}
      {loading && (
        <div className="overflow-x-auto">
          <Table className="min-w-[800px]">
            <TableHeader>
              <TableRow>
                <TableHead>שם הפרויקט</TableHead>
                <TableHead>תאריך התחלה</TableHead>
                <TableHead>כתובת</TableHead>
                <TableHead>מספר דיירים</TableHead>
                <TableHead>סטטיסטיקה</TableHead>
                <TableHead>פעולות</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {Array.from({ length: 4 }).map((_, i) => (
                <TableRow key={i}>
                  {Array.from({ length: 6 }).map((_, j) => (
                    <TableCell key={j}><Skeleton className="h-6 w-full" /></TableCell>
                  ))}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      {/* Empty state */}
      {!loading && projects.length === 0 && (
        <div className="text-center text-gray-500 py-16">
          אין עדיין פרויקטים במערכת. לחץ על "הוסף פרויקט חדש" כדי להתחיל.
        </div>
      )}

      {/* Projects table */}
      {!loading && projects.length > 0 && (
        <div className="overflow-x-auto">
          <Table className="min-w-[800px]">
            <TableHeader>
              <TableRow>
                <TableHead
                  className="cursor-pointer"
                  onClick={() => {
                    setSortBy('name');
                    setSortOrder(sortBy === 'name' && sortOrder === 'asc' ? 'desc' : 'asc');
                  }}
                >
                  שם הפרויקט
                </TableHead>
                <TableHead
                  className="cursor-pointer"
                  onClick={() => {
                    setSortBy('startDate');
                    setSortOrder(sortBy === 'startDate' && sortOrder === 'asc' ? 'desc' : 'asc');
                  }}
                >
                  תאריך התחלה
                </TableHead>
                <TableHead>כתובת</TableHead>
                <TableHead
                  className="cursor-pointer"
                  onClick={() => {
                    setSortBy('tenantsCount');
                    setSortOrder(sortBy === 'tenantsCount' && sortOrder === 'asc' ? 'desc' : 'asc');
                  }}
                >
                  מספר דיירים
                </TableHead>
                <TableHead>סטטיסטיקה</TableHead>
                <TableHead>פעולות</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {sorted.map((project) => (
                <TableRow key={project.id}>
                  <TableCell className="font-medium">{project.name}</TableCell>
                  <TableCell>{project.startDate}</TableCell>
                  <TableCell>{project.address}</TableCell>
                  <TableCell>{project.tenantsCount}</TableCell>
                  <TableCell>
                    <div className="flex items-center gap-1 text-sm">
                      <BarChart2 className="h-4 w-4 text-blue-500" />
                      {project.stats.handled}/{project.stats.total} קריאות טופלו
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex gap-2 justify-end">
                      <Button size="icon" variant="ghost" title="צפייה">
                        <Eye className="h-4 w-4" />
                      </Button>
                      <Button size="icon" variant="ghost" title="עריכה">
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button size="icon" variant="ghost" title="מחיקה">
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
