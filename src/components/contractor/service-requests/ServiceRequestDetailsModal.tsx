
import React from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { X, User, Hash, FileText, MessageSquare, Tag, Clock, CalendarDays, MapPin, Mail, Phone } from 'lucide-react';
import { Database } from '@/integrations/supabase/types';

type ServiceRequest = Database['public']['Tables']['service_requests']['Row'];

// Map from DB values to Hebrew UI values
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

const categoryMapping: Record<string, string> = {
  'electricity': 'חשמל',
  'plumbing': 'אינסטלציה',
  'hvac': 'מיזוג אוויר',
  'gas': 'גז',
  'dampness': 'לחות',
  'windows': 'חלונות',
  'doors': 'דלתות',
  'cleaning': 'ניקיון',
  'painting': 'צביעה',
  'other': 'אחר'
};

interface ServiceRequestDetailsModalProps {
  isOpen: boolean;
  onClose: () => void;
  request: ServiceRequest | null | undefined;
  tenantName: string;
  unitNumber: string;
  projectName: string;
}

const ServiceRequestDetailsModal: React.FC<ServiceRequestDetailsModalProps> = ({
  isOpen,
  onClose,
  request,
  tenantName,
  unitNumber,
  projectName
}) => {
  if (!request) return null;

  const getStatusBadge = (status: string) => {
    const statusLabel = statusMapping[status] || status;
    
    const statusStyles = {
      'ממתין': 'bg-yellow-50 text-yellow-700 border border-yellow-200',
      'בטיפול': 'bg-blue-50 text-blue-700 border border-blue-200',
      'הושלם': 'bg-green-50 text-green-700 border border-green-200',
      'בוטל': 'bg-gray-50 text-gray-700 border border-gray-200'
    };

    return statusStyles[statusLabel as keyof typeof statusStyles] || statusStyles['ממתין'];
  };

  const getPriorityBadge = (priority: string) => {
    const priorityLabel = priorityMapping[priority] || priority;

    const priorityStyles = {
      'דחוף': 'bg-red-50 text-red-700 border border-red-200',
      'בינוני': 'bg-orange-50 text-orange-700 border border-orange-200',
      'נמוך': 'bg-gray-50 text-gray-700 border border-gray-200'
    };

    return priorityStyles[priorityLabel as keyof typeof priorityStyles] || priorityStyles['בינוני'];
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('he-IL', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getCategoryName = (category: string) => {
    return categoryMapping[category] || category;
  };

  const hebrewStatus = statusMapping[request.status || 'pending'] || request.status;
  const hebrewPriority = priorityMapping[request.priority || 'medium'] || request.priority;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto bg-white rounded-2xl shadow-2xl p-0" dir="rtl">
        
        {/* Header */}
        <DialogHeader className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white p-6 rounded-t-2xl">
          <div className="flex items-center justify-between">
            <DialogTitle className="text-2xl font-bold text-right flex items-center gap-3">
              <div className="w-10 h-10 bg-white bg-opacity-20 rounded-lg flex items-center justify-center">
                <FileText className="text-white w-5 h-5" />
              </div>
              פרטי בקשת שירות מלאים
            </DialogTitle>
            <Button
              variant="ghost"
              size="sm"
              onClick={onClose}
              className="text-white hover:bg-white hover:bg-opacity-20 rounded-full w-8 h-8 p-0"
            >
              <X className="w-4 h-4" />
            </Button>
          </div>
          <p className="text-blue-100 text-right mt-2">צפה בכל הפרטים והמידע הנוגע לבקשת השירות</p>
        </DialogHeader>

        {/* Content */}
        <div className="p-8 space-y-8">
          
          {/* Basic Info Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-gray-50 p-6 rounded-xl border border-gray-200">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
                  <User className="text-blue-600 w-6 h-6" />
                </div>
                <div className="text-right flex-1">
                  <h4 className="text-sm font-semibold text-gray-500 mb-2">פרטי הדייר</h4>
                  <p className="text-xl font-bold text-gray-900 mb-1">{tenantName}</p>
                  <p className="text-sm text-gray-600">דירה {unitNumber}</p>
                  <p className="text-xs text-gray-500 mt-1">{projectName}</p>
                </div>
              </div>
            </div>
            
            <div className="bg-gray-50 p-6 rounded-xl border border-gray-200">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center">
                  <Tag className="text-green-600 w-6 h-6" />
                </div>
                <div className="text-right flex-1">
                  <h4 className="text-sm font-semibold text-gray-500 mb-2">סיווג הבקשה</h4>
                  <div className="space-y-2">
                    <div>
                      <p className="text-xs text-gray-500 mb-1">סטטוס</p>
                      <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusBadge(request.status || 'pending')}`}>
                        {hebrewStatus}
                      </span>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500 mb-1">עדיפות</p>
                      <span className={`px-3 py-1 rounded-full text-sm font-medium ${getPriorityBadge(request.priority || 'medium')}`}>
                        {hebrewPriority}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Request Details */}
          <div className="bg-white border-2 border-gray-100 p-6 rounded-xl shadow-sm">
            <h4 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2 justify-end">
              <FileText className="text-blue-600 w-5 h-5" />
              פרטי הבקשה המלאים
            </h4>
            
            <div className="space-y-4">
              <div>
                <h5 className="text-sm font-semibold text-gray-500 mb-2 flex items-center gap-2 justify-end">
                  <Hash className="w-4 h-4" />
                  נושא הבקשה
                </h5>
                <p className="text-lg font-bold text-gray-900 text-right bg-gray-50 p-3 rounded-lg">
                  {request.title || 'ללא נושא'}
                </p>
              </div>
              
              <div>
                <h5 className="text-sm font-semibold text-gray-500 mb-2 flex items-center gap-2 justify-end">
                  <MessageSquare className="w-4 h-4" />
                  תיאור מפורט
                </h5>
                <div className="bg-gray-50 p-4 rounded-lg">
                  <p className="text-gray-800 leading-relaxed text-right whitespace-pre-wrap">
                    {request.description || 'אין תיאור מפורט'}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Metadata Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-blue-50 p-4 rounded-xl border border-blue-200">
              <div className="flex items-center gap-3 justify-end mb-2">
                <CalendarDays className="text-blue-600 w-5 h-5" />
                <h5 className="text-sm font-semibold text-blue-800">תאריך יצירה</h5>
              </div>
              <p className="text-blue-900 font-bold text-right">
                {formatDate(request.created_at || '')}
              </p>
            </div>
            
            <div className="bg-purple-50 p-4 rounded-xl border border-purple-200">
              <div className="flex items-center gap-3 justify-end mb-2">
                <Tag className="text-purple-600 w-5 h-5" />
                <h5 className="text-sm font-semibold text-purple-800">קטגוריה</h5>
              </div>
              <p className="text-purple-900 font-bold text-right">
                {getCategoryName(request.category || 'other')}
              </p>
            </div>
            
            <div className="bg-orange-50 p-4 rounded-xl border border-orange-200">
              <div className="flex items-center gap-3 justify-end mb-2">
                <Clock className="text-orange-600 w-5 h-5" />
                <h5 className="text-sm font-semibold text-orange-800">עדכון אחרון</h5>
              </div>
              <p className="text-orange-900 font-bold text-right">
                {formatDate(request.updated_at || request.created_at || '')}
              </p>
            </div>
          </div>

          {/* Image Section */}
          {request.image_url && (
            <div className="bg-white border-2 border-gray-100 p-6 rounded-xl shadow-sm">
              <h4 className="text-lg font-bold text-gray-900 mb-4 text-right">תמונה מצורפת</h4>
              <div className="text-center">
                <img 
                  src={request.image_url} 
                  alt="תמונת הבקשה" 
                  className="max-w-full h-auto rounded-lg border shadow-md mx-auto max-h-80"
                />
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <DialogFooter className="flex justify-start p-6 border-t border-gray-200 bg-gray-50 rounded-b-2xl">
          <Button 
            onClick={onClose}
            variant="outline"
            className="h-12 px-8 border-2 border-gray-300 text-gray-700 hover:bg-gray-100 hover:border-gray-400 transition-all duration-200 text-lg rounded-xl flex items-center gap-2"
          >
            <X className="w-5 h-5" />
            סגור חלון
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default ServiceRequestDetailsModal;
