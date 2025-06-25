
import { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Search, Filter, Eye, Trash2 } from 'lucide-react';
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

  const updateRequestPriority = async (requestId: string, newPriority: string) => {
    try {
      const { error } = await supabase
        .from('service_requests')
        .update({ priority: newPriority as any })
        .eq('id', requestId);

      if (error) throw error;

      toast({
        title: 'עדיפות עודכנה',
        description: 'עדיפות הקריאה עודכנה בהצלחה',
      });

      onRequestsUpdate();
    } catch (error) {
      console.error('Error updating request priority:', error);
      toast({
        title: 'שגיאה',
        description: 'אירעה שגיאה בעדכון העדיפות',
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
    <Card>
      <CardHeader>
        <CardTitle>קריאות שירות</CardTitle>
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
            <Input
              placeholder="חיפוש בקריאות..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pr-10"
            />
          </div>
          <Select value={filterStatus} onValueChange={setFilterStatus}>
            <SelectTrigger className="w-full sm:w-48">
              <SelectValue placeholder="סנן לפי סטטוס" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">כל הסטטוסים</SelectItem>
              <SelectItem value="pending">ממתין</SelectItem>
              <SelectItem value="in_progress">בטיפול</SelectItem>
              <SelectItem value="completed">הושלם</SelectItem>
              <SelectItem value="cancelled">בוטל</SelectItem>
            </SelectContent>
          </Select>
          <Select value={filterProject} onValueChange={setFilterProject}>
            <SelectTrigger className="w-full sm:w-48">
              <SelectValue placeholder="סנן לפי פרויקט" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">כל הפרויקטים</SelectItem>
              {projects.map((project) => (
                <SelectItem key={project.id} value={project.id}>
                  {project.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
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
                  <TableHead className="text-right w-8">מס׳</TableHead>
                  <TableHead className="text-right min-w-[200px]">כותרת ותיאור</TableHead>
                  <TableHead className="text-right w-24">קטגוריה</TableHead>
                  <TableHead className="text-right w-32">סטטוס</TableHead>
                  <TableHead className="text-right w-32">עדיפות</TableHead>
                  <TableHead className="text-right w-32">תאריך</TableHead>
                  {isContractor && <TableHead className="text-right w-40">פעולות</TableHead>}
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredRequests.map((request, index) => {
                  const statusInfo = getStatusBadge(request.status || 'pending');
                  const priorityInfo = getPriorityBadge(request.priority || 'medium');
                  
                  return (
                    <TableRow key={request.id}>
                      <TableCell className="font-medium text-center w-8">
                        {index + 1}
                      </TableCell>
                      <TableCell className="min-w-[200px]">
                        <div className="space-y-1">
                          <div className="font-medium text-right">{request.title}</div>
                          <div className="text-sm text-gray-500 text-right line-clamp-2">
                            {request.description}
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="w-24">
                        <span className="text-sm">{request.category}</span>
                      </TableCell>
                      <TableCell className="w-32">
                        {isContractor ? (
                          <Select
                            value={request.status || 'pending'}
                            onValueChange={(value) => updateRequestStatus(request.id, value)}
                            dir="rtl"
                          >
                            <SelectTrigger className="w-28 h-8 text-xs">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent align="end">
                              <SelectItem value="pending">ממתין</SelectItem>
                              <SelectItem value="in_progress">בטיפול</SelectItem>
                              <SelectItem value="completed">הושלם</SelectItem>
                              <SelectItem value="cancelled">בוטל</SelectItem>
                            </SelectContent>
                          </Select>
                        ) : (
                          <Badge variant={statusInfo.variant}>{statusInfo.label}</Badge>
                        )}
                      </TableCell>
                      <TableCell className="w-32">
                        {isContractor ? (
                          <Select
                            value={request.priority || 'medium'}
                            onValueChange={(value) => updateRequestPriority(request.id, value)}
                            dir="rtl"
                          >
                            <SelectTrigger className="w-28 h-8 text-xs">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent align="end">
                              <SelectItem value="urgent">דחופה</SelectItem>
                              <SelectItem value="high">גבוהה</SelectItem>
                              <SelectItem value="medium">בינונית</SelectItem>
                              <SelectItem value="low">נמוכה</SelectItem>
                            </SelectContent>
                          </Select>
                        ) : (
                          <Badge variant={priorityInfo.variant}>{priorityInfo.label}</Badge>
                        )}
                      </TableCell>
                      <TableCell className="w-32">
                        <span className="text-sm">
                          {new Date(request.created_at).toLocaleDateString('he-IL')}
                        </span>
                      </TableCell>
                      {isContractor && (
                        <TableCell className="w-40">
                          <div className="flex gap-2 justify-end">
                            <Button
                              variant="outline"
                              size="sm"
                              className="h-8 w-8 p-0"
                            >
                              <Eye className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              className="h-8 w-8 p-0 text-red-600 hover:text-red-700"
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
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
