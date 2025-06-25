import React, { useState, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from '@/components/ui/button';
import { supabase } from '@/integrations/supabase/client';
import { Phone, Mail, User, Building, FileText, Calendar } from 'lucide-react';
import { toast } from 'sonner';

interface ServiceRequestDetailsModalProps {
  isOpen: boolean;
  onClose: () => void;
  requestId: string;
  onRequestsUpdate?: () => void;
}

interface ServiceRequestDetails {
  id: string;
  title: string;
  description: string;
  category: string;
  status: string;
  priority: string;
  created_at: string;
  tenant: {
    id: string;
    full_name: string;
    email: string;
    phone?: string;
  };
  project: {
    id: string;
    name: string;
  };
  unit_number?: string;
}

const ServiceRequestDetailsModal = ({
  isOpen,
  onClose,
  requestId,
  onRequestsUpdate
}: ServiceRequestDetailsModalProps) => {
  const [requestDetails, setRequestDetails] = useState<ServiceRequestDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (isOpen && requestId) {
      fetchRequestDetails();
    }
  }, [isOpen, requestId]);

  const fetchRequestDetails = async () => {
    try {
      setLoading(true);
      console.log('Fetching request details for ID:', requestId);
      
      const { data, error } = await supabase
        .from('service_requests')
        .select(`
          id,
          title,
          description,
          category,
          status,
          priority,
          created_at,
          tenant_id,
          project_id
        `)
        .eq('id', requestId)
        .single();

      if (error) {
        console.error('Error fetching request details:', error);
        toast.error('שגיאה בטעינת פרטי הבקשה');
        return;
      }

      console.log('Service request data:', data);

      // Get tenant details
      const { data: tenantData, error: tenantError } = await supabase
        .from('profiles')
        .select('id, full_name, email, phone')
        .eq('id', data.tenant_id)
        .single();

      if (tenantError) {
        console.error('Error fetching tenant details:', tenantError);
      }

      // Get project details
      const { data: projectData, error: projectError } = await supabase
        .from('projects')
        .select('id, name')
        .eq('id', data.project_id)
        .single();

      if (projectError) {
        console.error('Error fetching project details:', projectError);
      }

      // Get unit number from project_tenants
      const { data: projectTenant, error: projectTenantError } = await supabase
        .from('project_tenants')
        .select('unit_number')
        .eq('tenant_id', data.tenant_id)
        .eq('project_id', data.project_id)
        .single();

      if (projectTenantError) {
        console.error('Error fetching project tenant details:', projectTenantError);
      }

      setRequestDetails({
        id: data.id,
        title: data.title,
        description: data.description,
        category: data.category,
        status: data.status,
        priority: data.priority,
        created_at: data.created_at,
        tenant: {
          id: tenantData?.id || data.tenant_id,
          full_name: tenantData?.full_name || 'דייר לא ידוע',
          email: tenantData?.email || '',
          phone: tenantData?.phone
        },
        project: {
          id: projectData?.id || data.project_id,
          name: projectData?.name || 'פרויקט לא ידוע'
        },
        unit_number: projectTenant?.unit_number
      });
    } catch (error) {
      console.error('Error fetching request details:', error);
      toast.error('שגיאה בטעינת פרטי הבקשה');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    try {
      setDeleting(true);
      console.log('Deleting request:', requestId);

      const { error } = await supabase
        .from('service_requests')
        .delete()
        .eq('id', requestId);

      if (error) {
        console.error('Error deleting request:', error);
        toast.error('שגיאה במחיקת הבקשה');
        return;
      }

      toast.success('הבקשה נמחקה בהצלחה');
      setShowDeleteConfirm(false);
      onClose();
      
      // Call the update callback instead of reloading
      if (onRequestsUpdate) {
        onRequestsUpdate();
      }
    } catch (error) {
      console.error('Error deleting request:', error);
      toast.error('שגיאה במחיקת הבק세');
    } finally {
      setDeleting(false);
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'pending': return 'ממתין';
      case 'in_progress': return 'בטיפול';
      case 'completed': return 'הושלם';
      default: return 'לא ידוע';
    }
  };

  const getPriorityText = (priority: string) => {
    switch (priority) {
      case 'urgent': return 'דחוף';
      case 'high': return 'גבוה';
      case 'medium': return 'בינוני';
      case 'low': return 'נמוך';
      default: return 'בינוני';
    }
  };

  if (loading) {
    return (
      <Dialog open={isOpen} onOpenChange={onClose}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto" dir="rtl">
          <div className="flex items-center justify-center p-8">
            <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
            <span className="mr-3 text-gray-600">טוען פרטי בקשה...</span>
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  if (!requestDetails) {
    return (
      <Dialog open={isOpen} onOpenChange={onClose}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto" dir="rtl">
          <div className="text-center p-8">
            <p className="text-gray-600">לא ניתן לטעון את פרטי הבקשה</p>
            <Button onClick={onClose} className="mt-4">
              סגור
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <>
      <Dialog open={isOpen} onOpenChange={onClose}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto" dir="rtl">
          <DialogHeader className="text-right border-b border-gray-200 pb-6">
            <DialogTitle className="text-2xl font-bold text-gray-900 flex items-center gap-3 justify-end">
              <span>פרטי בקשת שירות</span>
              <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center">
                <FileText className="w-5 h-5 text-white" />
              </div>
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-8 mt-6">
            {/* Request Details Section */}
            <div className="bg-gray-50 rounded-xl p-6">
              <h3 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2 justify-end">
                <span>פרטי הבקשה</span>
                <FileText className="w-5 h-5 text-gray-600" />
              </h3>
              
              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="text-right">
                    <label className="text-sm font-medium text-gray-600 block mb-2">שם הדייר</label>
                    <div className="bg-white border border-gray-200 rounded-lg p-3 flex items-center gap-2 justify-end">
                      <span className="font-medium text-gray-900">{requestDetails.tenant.full_name}</span>
                      <User className="w-4 h-4 text-gray-500" />
                    </div>
                  </div>

                  <div className="text-right">
                    <label className="text-sm font-medium text-gray-600 block mb-2">מספר דירה</label>
                    <div className="bg-white border border-gray-200 rounded-lg p-3 flex items-center gap-2 justify-end">
                      <span className="font-medium text-gray-900">{requestDetails.unit_number || 'לא צוין'}</span>
                      <Building className="w-4 h-4 text-gray-500" />
                    </div>
                  </div>
                </div>

                <div className="text-right">
                  <label className="text-sm font-medium text-gray-600 block mb-2">פרויקט</label>
                  <div className="bg-white border border-gray-200 rounded-lg p-3 flex items-center gap-2 justify-end">
                    <span className="font-medium text-gray-900">{requestDetails.project.name}</span>
                    <Building className="w-4 h-4 text-gray-500" />
                  </div>
                </div>

                <div className="text-right">
                  <label className="text-sm font-medium text-gray-600 block mb-2">נושא הבקשה</label>
                  <div className="bg-white border border-gray-200 rounded-lg p-3">
                    <p className="font-medium text-gray-900">{requestDetails.title}</p>
                  </div>
                </div>

                <div className="text-right">
                  <label className="text-sm font-medium text-gray-600 block mb-2">תיאור מלא של הבקשה</label>
                  <div className="bg-white border border-gray-200 rounded-lg p-4">
                    <p className="text-gray-900 leading-relaxed whitespace-pre-wrap">{requestDetails.description}</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="text-right">
                    <label className="text-sm font-medium text-gray-600 block mb-2">סטטוס</label>
                    <div className="bg-white border border-gray-200 rounded-lg p-3">
                      <span className="font-medium text-gray-900">{getStatusText(requestDetails.status)}</span>
                    </div>
                  </div>

                  <div className="text-right">
                    <label className="text-sm font-medium text-gray-600 block mb-2">עדיפות</label>
                    <div className="bg-white border border-gray-200 rounded-lg p-3">
                      <span className="font-medium text-gray-900">{getPriorityText(requestDetails.priority)}</span>
                    </div>
                  </div>

                  <div className="text-right">
                    <label className="text-sm font-medium text-gray-600 block mb-2">תאריך יצירה</label>
                    <div className="bg-white border border-gray-200 rounded-lg p-3 flex items-center gap-2 justify-end">
                      <span className="font-medium text-gray-900">
                        {new Date(requestDetails.created_at).toLocaleDateString('he-IL')}
                      </span>
                      <Calendar className="w-4 h-4 text-gray-500" />
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Contact Information Section */}
            <div className="bg-blue-50 rounded-xl p-6">
              <h3 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2 justify-end">
                <span>פרטי יצירת קשר</span>
                <Phone className="w-5 h-5 text-blue-600" />
              </h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="text-right">
                  <label className="text-sm font-medium text-gray-600 block mb-2">טלפון</label>
                  {requestDetails.tenant.phone ? (
                    <a 
                      href={`tel:${requestDetails.tenant.phone}`}
                      className="bg-white border border-gray-200 rounded-lg p-3 flex items-center gap-2 justify-end hover:bg-gray-50 transition-colors cursor-pointer"
                    >
                      <span className="font-medium text-blue-600">{requestDetails.tenant.phone}</span>
                      <Phone className="w-4 h-4 text-blue-600" />
                    </a>
                  ) : (
                    <div className="bg-white border border-gray-200 rounded-lg p-3 flex items-center gap-2 justify-end">
                      <span className="font-medium text-gray-500">לא צוין</span>
                      <Phone className="w-4 h-4 text-gray-400" />
                    </div>
                  )}
                </div>

                <div className="text-right">
                  <label className="text-sm font-medium text-gray-600 block mb-2">אימייל</label>
                  <a 
                    href={`mailto:${requestDetails.tenant.email}`}
                    className="bg-white border border-gray-200 rounded-lg p-3 flex items-center gap-2 justify-end hover:bg-gray-50 transition-colors cursor-pointer"
                  >
                    <span className="font-medium text-blue-600">{requestDetails.tenant.email}</span>
                    <Mail className="w-4 h-4 text-blue-600" />
                  </a>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex justify-between items-center pt-6 border-t border-gray-200 gap-4">
              <div className="flex gap-3">
                <Button
                  onClick={() => setShowDeleteConfirm(true)}
                  className="bg-gradient-to-r from-red-600 to-pink-600 hover:from-red-700 hover:to-pink-700 text-white px-6 py-2 rounded-lg shadow-md hover:shadow-lg transition-all duration-300"
                >
                  <FileText className="w-4 h-4 ml-2" />
                  מחק בקשה
                </Button>
              </div>
              
              <Button
                onClick={onClose}
                variant="outline"
                className="px-6 py-2 border-gray-300 hover:bg-gray-50 hover:border-gray-400 transition-all duration-200 rounded-lg"
              >
                סגור
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Modal */}
      <Dialog open={showDeleteConfirm} onOpenChange={setShowDeleteConfirm}>
        <DialogContent className="max-w-md" dir="rtl">
          <DialogHeader className="text-right">
            <DialogTitle className="text-lg font-bold text-gray-900">אישור מחיקה</DialogTitle>
          </DialogHeader>
          
          <div className="py-4">
            <p className="text-gray-700 text-right">
              האם אתה בטוח שברצונך למחוק את בקשת השירות הזאת?
            </p>
            <p className="text-sm text-gray-500 text-right mt-2">
              פעולה זו לא ניתנת לביטול.
            </p>
          </div>
          
          <div className="flex justify-end gap-3 pt-4 border-t border-gray-200">
            <Button
              onClick={() => setShowDeleteConfirm(false)}
              variant="outline"
              className="px-4 py-2"
              disabled={deleting}
            >
              בטל
            </Button>
            <Button
              onClick={handleDelete}
              className="bg-red-600 hover:bg-red-700 text-white px-4 py-2"
              disabled={deleting}
            >
              {deleting ? 'מוחק...' : 'מחק'}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default ServiceRequestDetailsModal;
