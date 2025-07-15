
import React from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Building, Calendar, Users, MapPin, FileText } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { format } from 'date-fns';
import { he } from 'date-fns/locale';
import { uiLogger } from '@/utils/logger';

interface ViewProjectDialogProps {
  isOpen: boolean;
  onClose: () => void;
  projectId: string | null;
}

interface ProjectDetails {
  id: string;
  name: string;
  address: string;
  description: string | null;
  status: string;
  created_at: string;
  start_date: string | null;
  end_date: string | null;
  project_tenants: Array<{
    id: string;
    tenant: {
      full_name: string;
      email: string;
    };
    unit_number: string | null;
  }>;
}

export const ViewProjectDialog = ({ isOpen, onClose, projectId }: ViewProjectDialogProps) => {
  const { data: project, isLoading } = useQuery({
    queryKey: ['project-details', projectId],
    queryFn: async () => {
      if (!projectId) return null;
      
      uiLogger.debug('Fetching project details', { projectId });
      
      const { data, error } = await supabase
        .from('projects')
        .select(`
          *,
          project_tenants(
            id,
            unit_number,
            tenant:profiles(full_name, email)
          )
        `)
        .eq('id', projectId)
        .single();

      if (error) {
        uiLogger.error('Error fetching project details', error);
        throw error;
      }

      uiLogger.info('Project details fetched successfully', { projectId: data?.id });
      return data as ProjectDetails;
    },
    enabled: !!projectId && isOpen,
  });

  const getStatusBadge = (status: string) => {
    const statusMap = {
      planning: { label: 'תכנון', color: 'bg-blue-100 text-blue-800' },
      active: { label: 'פעיל', color: 'bg-green-100 text-green-800' },
      completed: { label: 'הושלם', color: 'bg-gray-100 text-gray-800' },
      paused: { label: 'מושהה', color: 'bg-yellow-100 text-yellow-800' }
    };

    const statusInfo = statusMap[status as keyof typeof statusMap] || statusMap.planning;
    
    return (
      <Badge className={statusInfo.color}>
        {statusInfo.label}
      </Badge>
    );
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto" dir="rtl">
        <DialogHeader>
          <DialogTitle className="text-right">פרטי פרויקט</DialogTitle>
        </DialogHeader>

        {isLoading ? (
          <div className="flex justify-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          </div>
        ) : project ? (
          <div className="space-y-6">
            {/* Project Header */}
            <Card>
              <CardHeader>
                <div className="flex justify-between items-start">
                  <div>
                    <CardTitle className="text-xl font-bold text-right">{project.name}</CardTitle>
                    <div className="flex items-center gap-2 mt-2">
                      <MapPin className="h-4 w-4 text-gray-500" />
                      <span className="text-gray-600">{project.address}</span>
                    </div>
                  </div>
                  {getStatusBadge(project.status)}
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="flex items-center gap-2">
                    <Calendar className="h-4 w-4 text-gray-500" />
                    <div>
                      <p className="text-sm text-gray-600">תאריך יצירה</p>
                      <p className="font-medium">
                        {format(new Date(project.created_at), 'dd/MM/yyyy', { locale: he })}
                      </p>
                    </div>
                  </div>
                  
                  {project.start_date && (
                    <div className="flex items-center gap-2">
                      <Calendar className="h-4 w-4 text-gray-500" />
                      <div>
                        <p className="text-sm text-gray-600">תאריך התחלה</p>
                        <p className="font-medium">
                          {format(new Date(project.start_date), 'dd/MM/yyyy', { locale: he })}
                        </p>
                      </div>
                    </div>
                  )}
                  
                  <div className="flex items-center gap-2">
                    <Users className="h-4 w-4 text-gray-500" />
                    <div>
                      <p className="text-sm text-gray-600">מספר דיירים</p>
                      <p className="font-medium">{project.project_tenants?.length || 0}</p>
                    </div>
                  </div>
                </div>
                
                {project.description && (
                  <div className="mt-4">
                    <p className="text-sm text-gray-600 mb-2">תיאור</p>
                    <p className="text-gray-900">{project.description}</p>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Tenants List */}
            {project.project_tenants && project.project_tenants.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Users className="h-5 w-5" />
                    דיירים בפרויקט
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {project.project_tenants.map((tenant) => (
                      <div key={tenant.id} className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                        <div>
                          <p className="font-medium">{tenant.tenant?.full_name}</p>
                          <p className="text-sm text-gray-600">{tenant.tenant?.email}</p>
                        </div>
                        {tenant.unit_number && (
                          <Badge variant="outline">יחידה {tenant.unit_number}</Badge>
                        )}
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        ) : (
          <div className="text-center py-8">
            <p className="text-gray-600">לא נמצאו פרטי פרויקט</p>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
};
