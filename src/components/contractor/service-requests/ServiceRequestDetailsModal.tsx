
import React from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { User, Flag, FileText, Calendar, Phone, Mail, MapPin, Edit, Trash2, X } from 'lucide-react';
import { Database } from '@/integrations/supabase/types';

type ServiceRequest = Database['public']['Tables']['service_requests']['Row'];

interface ServiceRequestDetailsModalProps {
  isOpen: boolean;
  onClose: () => void;
  request?: ServiceRequest | null;
  tenantName: string;
  unitNumber: string;
  projectName: string;
}

const statusMapping: Record<string, string> = {
  'pending': 'ממתין',
  'in_progress': 'בטיפול',
  'completed': 'הושלם',
  'cancelled': 'בוטל'
};

const priorityMapping: Record<string, string> = {
  'urgent': 'דחוף',
  'high': 'דחוף',
  'medium': 'בינוני',
  'low': 'נמוך'
};

const ServiceRequestDetailsModal: React.FC<ServiceRequestDetailsModalProps> = ({
  isOpen,
  onClose,
  request,
  tenantName,
  unitNumber,
  projectName
}) => {
  if (!request) return null;

  const hebrewStatus = statusMapping[request.status || 'pending'];
  const hebrewPriority = priorityMapping[request.priority || 'medium'];

  const getStatusBadgeColor = (status: string) => {
    switch (status) {
      case 'ממתין': return 'bg-yellow-100 text-yellow-800';
      case 'בטיפול': return 'bg-blue-100 text-blue-800';
      case 'הושלם': return 'bg-green-100 text-green-800';
      case 'בוטל': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getPriorityBadgeColor = (priority: string) => {
    switch (priority) {
      case 'דחוף': return 'bg-red-100 text-red-800';
      case 'בינוני': return 'bg-orange-100 text-orange-800';
      case 'נמוך': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto" dir="rtl">
        <DialogHeader className="pb-6 border-b border-gray-100">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-xl flex items-center justify-center shadow-md">
                <FileText className="text-white w-6 h-6" />
              </div>
              <div>
                <DialogTitle className="text-2xl font-bold text-gray-900">פרטי בקשת שירות</DialogTitle>
              </div>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={onClose}
              className="w-10 h-10 rounded-full hover:bg-gray-100"
            >
              <X className="w-4 h-4 text-gray-500" />
            </Button>
          </div>
        </DialogHeader>

        <div className="space-y-8 pt-6">
          {/* Request Info Section */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-gray-50 p-5 rounded-xl border border-gray-200">
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 bg-gradient-to-r from-blue-100 to-blue-50 rounded-lg flex items-center justify-center">
                  <User className="text-blue-600 w-5 h-5" />
                </div>
                <div className="text-right flex-1">
                  <h4 className="text-sm font-semibold text-gray-500 mb-1">דייר ודירה</h4>
                  <p className="text-lg font-bold text-gray-900">{tenantName}</p>
                  <p className="text-sm text-gray-500">דירה {unitNumber}, {projectName}</p>
                </div>
              </div>
            </div>
            
            <div className="bg-gray-50 p-5 rounded-xl border border-gray-200">
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 bg-gradient-to-r from-green-100 to-green-50 rounded-lg flex items-center justify-center">
                  <Flag className="text-green-600 w-5 h-5" />
                </div>
                <div className="text-right flex-1">
                  <h4 className="text-sm font-semibold text-gray-500 mb-1">סיווג</h4>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <p className="text-xs text-gray-500 mb-1">עדיפות</p>
                      <Badge className={`${getPriorityBadgeColor(hebrewPriority)} px-3 py-1 rounded-full text-sm font-medium flex items-center gap-1 justify-center`}>
                        <Flag className="w-3 h-3" />
                        {hebrewPriority}
                      </Badge>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500 mb-1">סטטוס</p>
                      <Badge className={`${getStatusBadgeColor(hebrewStatus)} px-3 py-1 rounded-full text-sm font-medium flex items-center gap-1 justify-center`}>
                        {hebrewStatus}
                      </Badge>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Request Details Section */}
          <div className="bg-gray-50 p-5 rounded-xl border border-gray-200">
            <h4 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2 justify-end">
              <FileText className="text-blue-600 w-5 h-5" />
              פרטי הבקשה
            </h4>
            
            <div className="space-y-4">
              <div>
                <h5 className="text-sm font-semibold text-gray-500 mb-1">נושא הבקשה</h5>
                <p className="text-lg font-bold text-gray-900">{request.title || 'ללא נושא'}</p>
              </div>
              
              <div>
                <h5 className="text-sm font-semibold text-gray-500 mb-1">תיאור מפורט</h5>
                <p className="text-gray-800 leading-relaxed">
                  {request.description || 'אין תיאור זמין'}
                </p>
              </div>

              {request.category && (
                <div>
                  <h5 className="text-sm font-semibold text-gray-500 mb-1">קטגוריה</h5>
                  <p className="text-gray-800">{request.category}</p>
                </div>
              )}
            </div>
          </div>

          {/* Metadata Section */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-white p-4 rounded-lg border border-gray-200 shadow-sm">
              <h5 className="text-sm font-semibold text-gray-500 mb-1">תאריך יצירה</h5>
              <p className="text-gray-900 font-medium">
                {new Date(request.created_at || '').toLocaleDateString('he-IL')}
              </p>
              <p className="text-xs text-gray-400">
                {new Date(request.created_at || '').toLocaleTimeString('he-IL', { 
                  hour: '2-digit', 
                  minute: '2-digit' 
                })}
              </p>
            </div>
            
            <div className="bg-white p-4 rounded-lg border border-gray-200 shadow-sm">
              <h5 className="text-sm font-semibold text-gray-500 mb-1">אחראי טיפול</h5>
              <p className="text-gray-900 font-medium">אבי אינסטלציה</p>
              <p className="text-xs text-blue-600">05X-9876543</p>
            </div>
            
            <div className="bg-white p-4 rounded-lg border border-gray-200 shadow-sm">
              <h5 className="text-sm font-semibold text-gray-500 mb-1">תאריך עדכון אחרון</h5>
              <p className="text-gray-900 font-medium">
                {new Date(request.updated_at || request.created_at || '').toLocaleDateString('he-IL')}
              </p>
              <p className="text-xs text-gray-400">
                {new Date(request.updated_at || request.created_at || '').toLocaleTimeString('he-IL', { 
                  hour: '2-digit', 
                  minute: '2-digit' 
                })}
              </p>
            </div>
          </div>

          {/* Contact & Location Section */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm">
              <h4 className="text-lg font-bold text-gray-900 mb-3 flex items-center gap-2 justify-end">
                <User className="text-blue-600 w-5 h-5" />
                פרטי יצירת קשר
              </h4>
              <div className="space-y-3">
                <div className="flex items-center justify-end gap-3">
                  <span className="w-8 h-8 bg-blue-50 rounded-full flex items-center justify-center">
                    <Mail className="text-blue-600 w-4 h-4" />
                  </span>
                  <a href={`mailto:${tenantName.toLowerCase().replace(' ', '.')}@example.com`} className="text-blue-600 hover:text-blue-800">
                    {tenantName.toLowerCase().replace(' ', '.')}@example.com
                  </a>
                </div>
                <div className="flex items-center justify-end gap-3">
                  <span className="w-8 h-8 bg-blue-50 rounded-full flex items-center justify-center">
                    <Phone className="text-blue-600 w-4 h-4" />
                  </span>
                  <a href="tel:0501234567" className="text-gray-900 hover:text-blue-600">050-1234567</a>
                </div>
              </div>
            </div>
            
            <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm">
              <h4 className="text-lg font-bold text-gray-900 mb-3 flex items-center gap-2 justify-end">
                <MapPin className="text-blue-600 w-5 h-5" />
                מיקום
              </h4>
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 bg-blue-50 rounded-lg flex items-center justify-center">
                  <MapPin className="text-blue-600 w-5 h-5" />
                </div>
                <div className="text-right">
                  <p className="text-gray-900 font-medium">רחוב הרצל 1, תל אביב</p>
                  <p className="text-sm text-gray-500">כניסה א', קומה 3</p>
                  <Button
                    variant="link"
                    className="text-blue-600 text-sm font-medium mt-1 hover:text-blue-800 p-0 h-auto"
                  >
                    <MapPin className="w-3 h-3 ml-1" />
                    הצג במפה
                  </Button>
                </div>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3 pt-4 border-t border-gray-200">
            <Button className="h-12 px-6 bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-medium rounded-xl shadow-md hover:shadow-lg transition-all flex items-center gap-2">
              <Edit className="w-4 h-4" />
              ערוך בקשה
            </Button>
            <Button className="h-12 px-6 bg-gradient-to-r from-red-600 to-pink-600 text-white font-medium rounded-xl shadow-md hover:shadow-lg transition-all flex items-center gap-2">
              <Trash2 className="w-4 h-4" />
              מחק בקשה
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default ServiceRequestDetailsModal;
