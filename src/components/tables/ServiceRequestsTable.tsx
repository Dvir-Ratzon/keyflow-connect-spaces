
import { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Search, Filter } from 'lucide-react';
import { Database } from '@/integrations/supabase/types';
import { supabase } from '@/integrations/supabase/client';
import { toast } from '@/hooks/use-toast';

type ServiceRequest = Database['public']['Tables']['service_requests']['Row'];
type Project = Database['public']['Tables']['projects']['Row'];

interface ServiceRequestsTableProps {
  requests: ServiceRequest[];
  projects: Project[];
  onRequestsUpdate: () => void;
  isContractor?: boolean;
}

const ServiceRequestsTable = ({ 
  requests, 
  projects, 
  onRequestsUpdate, 
  isContractor = false 
}: ServiceRequestsTableProps) => {
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [filterProject, setFilterProject] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState('');

  const getStatusBadge = (status: string) => {
    const statusMap = {
      pending: { label: 'ממתין', variant: 'destructive' as const },
      in_progress: { label: 'בטיפול', variant: 'default' as const },
      completed: { label: 'הושלם', variant: 'secondary' as const },
      cancelled: { label: 'בוטל', variant: 'secondary' as const },
    };
    return statusMap[status as keyof typeof statusMap] || { label: status, variant: 'secondary' as const };
  };

  const getPriorityBadge = (priority: string) => {
    const priorityMap = {
      low: { label: 'נמוכה', variant: 'secondary' as const },
      medium: { label: 'בינונית', variant: 'default' as const },
      high: { label: 'גבוהה', variant: 'destructive' as const },
      urgent: { label: 'דחופה', variant: 'destructive' as const },
    };
    return priorityMap[priority as keyof typeof priorityMap] || { label: priority, variant: 'secondary' as const };
  };

  const getProjectName = (projectId: string) => {
    const project = projects.find(p => p.id === projectId);
    return project?.name || 'פרויקט לא ידוע';
  };

  const updateRequestStatus = async (requestId: string, newStatus: string) => {
    try {
      const { error } = await supabase
        .from('service_requests')
        .update({ 
          status: newStatus as any,
          completed_at: newStatus === 'completed' ? new Date().toISOString() : null
        })
        .eq('id', requestId);

      if (error) throw error;

      toast({
        title: 'סטטוס עודכן',
        description: 'סטטוס הקריאה עודכן בהצלחה',
      });

      onRequestsUpdate();
    } catch (error) {
      console.error('Error updating request status:', error);
      toast({
        title: 'שגיאה',
        description: 'אירעה שגיאה בעדכון הסטטוס',
        variant: 'destructive',
      });
    }
  };

  const filteredRequests = requests.filter(request => {
    if (filterStatus !== 'all' && request.status !== filterStatus) return false;
    if (filterProject !== 'all' && request.project_id !== filterProject) return false;
    if (searchTerm && !request.title.toLowerCase().includes(searchTerm.toLowerCase()) &&
        !request.description.toLowerCase().includes(searchTerm.toLowerCase())) return false;
    return true;
  });

  return (
    <Card dir="rtl">
      <CardHeader>
        <CardTitle className="text-right">קריאות שירות</CardTitle>
        <div className="flex flex-col sm:flex-row gap-4" dir="rtl">
          <div className="relative flex-1">
            <Search className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
            <Input
              placeholder="חיפוש בקריאות..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pr-10 text-right"
              dir="rtl"
            />
          </div>
          <div dir="rtl">
            <Select value={filterStatus} onValueChange={setFilterStatus} dir="rtl">
              <SelectTrigger className="w-full sm:w-48 text-right flex-row-reverse">
                <SelectValue placeholder="סנן לפי סטטוס" />
              </SelectTrigger>
              <SelectContent className="text-right" align="end">
                <SelectItem value="all" className="text-right justify-end">כל הסטטוסים</SelectItem>
                <SelectItem value="pending" className="text-right justify-end">ממתין</SelectItem>
                <SelectItem value="in_progress" className="text-right justify-end">בטיפול</SelectItem>
                <SelectItem value="completed" className="text-right justify-end">הושלם</SelectItem>
                <SelectItem value="cancelled" className="text-right justify-end">בוטל</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div dir="rtl">
            <Select value={filterProject} onValueChange={setFilterProject} dir="rtl">
              <SelectTrigger className="w-full sm:w-48 text-right flex-row-reverse">
                <SelectValue placeholder="סנן לפי פרויקט" />
              </SelectTrigger>
              <SelectContent className="text-right" align="end">
                <SelectItem value="all" className="text-right justify-end">כל הפרויקטים</SelectItem>
                {projects.map((project) => (
                  <SelectItem key={project.id} value={project.id} className="text-right justify-end">
                    {project.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {filteredRequests.length === 0 ? (
          <div className="text-center py-8">
            <p className="text-gray-500">אין קריאות שירות להצגה</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="text-right">כותרת</TableHead>
                  <TableHead className="text-right">פרויקט</TableHead>
                  <TableHead className="text-right">קטגוריה</TableHead>
                  <TableHead className="text-right">עדיפות</TableHead>
                  <TableHead className="text-right">סטטוס</TableHead>
                  <TableHead className="text-right">תאריך</TableHead>
                  {isContractor && <TableHead className="text-right">פעולות</TableHead>}
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredRequests.map((request) => {
                  const statusInfo = getStatusBadge(request.status || 'pending');
                  const priorityInfo = getPriorityBadge(request.priority || 'medium');
                  
                  return (
                    <TableRow key={request.id}>
                      <TableCell className="font-medium text-right">{request.title}</TableCell>
                      <TableCell className="text-right">{getProjectName(request.project_id)}</TableCell>
                      <TableCell className="text-right">{request.category}</TableCell>
                      <TableCell className="text-right">
                        <Badge variant={priorityInfo.variant}>{priorityInfo.label}</Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <Badge variant={statusInfo.variant}>{statusInfo.label}</Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        {new Date(request.created_at).toLocaleDateString('he-IL')}
                      </TableCell>
                      {isContractor && (
                        <TableCell className="text-right">
                          <div dir="rtl">
                            <Select
                              value={request.status || 'pending'}
                              onValueChange={(value) => updateRequestStatus(request.id, value)}
                              dir="rtl"
                            >
                              <SelectTrigger className="w-32 text-right flex-row-reverse">
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent className="text-right" align="end">
                                <SelectItem value="pending" className="text-right justify-end">ממתין</SelectItem>
                                <SelectItem value="in_progress" className="text-right justify-end">בטיפול</SelectItem>
                                <SelectItem value="completed" className="text-right justify-end">הושלם</SelectItem>
                                <SelectItem value="cancelled" className="text-right justify-end">בוטל</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                        </TableCell>
                      )}
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default ServiceRequestsTable;
