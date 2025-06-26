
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
import { X, User, Hash, FileText, MessageSquare, Tag, Clock, CalendarDays, MapPin, Building, Zap } from 'lucide-react';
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
      'ממתין': 'bg-gradient-to-r from-amber-50 to-yellow-50 text-amber-800 border-2 border-amber-200 shadow-sm',
      'בטיפול': 'bg-gradient-to-r from-blue-50 to-indigo-50 text-blue-800 border-2 border-blue-200 shadow-sm',
      'הושלם': 'bg-gradient-to-r from-green-50 to-emerald-50 text-green-800 border-2 border-green-200 shadow-sm',
      'בוטל': 'bg-gradient-to-r from-gray-50 to-slate-50 text-gray-700 border-2 border-gray-200 shadow-sm'
    };

    return statusStyles[statusLabel as keyof typeof statusStyles] || statusStyles['ממתין'];
  };

  const getPriorityBadge = (priority: string) => {
    const priorityLabel = priorityMapping[priority] || priority;

    const priorityStyles = {
      'דחוף': 'bg-gradient-to-r from-red-50 to-rose-50 text-red-800 border-2 border-red-200 shadow-sm',
      'בינוני': 'bg-gradient-to-r from-orange-50 to-amber-50 text-orange-800 border-2 border-orange-200 shadow-sm',
      'נמוך': 'bg-gradient-to-r from-gray-50 to-slate-50 text-gray-700 border-2 border-gray-200 shadow-sm'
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
      <DialogContent className="max-w-5xl max-h-[95vh] overflow-y-auto bg-white rounded-3xl shadow-2xl border-0 p-0" dir="rtl">
        
        {/* Enhanced Header with Purple Gradient */}
        <DialogHeader className="bg-gradient-to-l from-purple-600 via-indigo-600 to-blue-600 text-white p-8 rounded-t-3xl relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-white/10 to-transparent"></div>
          <div className="relative z-10">
            <div className="flex items-center justify-between mb-4">
              <DialogTitle className="text-3xl font-bold text-right flex items-center gap-4">
                <div className="w-14 h-14 bg-white/20 backdrop-blur-sm rounded-2xl flex items-center justify-center ring-2 ring-white/30">
                  <FileText className="text-white w-7 h-7" />
                </div>
                <div>
                  <div className="text-3xl font-bold">פרטי בקשת שירות</div>
                  <div className="text-lg font-medium text-purple-100 mt-1">בקשה מספר #{request.id?.slice(-6) || '000000'}</div>
                </div>
              </DialogTitle>
              <Button
                variant="ghost"
                size="sm"
                onClick={onClose}
                className="text-white hover:bg-white/20 rounded-xl w-10 h-10 p-0 transition-all duration-200 hover:scale-105"
              >
                <X className="w-5 h-5" />
              </Button>
            </div>
            <p className="text-purple-100 text-right text-lg leading-relaxed">
              צפה בכל הפרטים והמידע הנוגע לבקשת השירות הזו
            </p>
          </div>
        </DialogHeader>

        {/* Enhanced Content */}
        <div className="p-8 space-y-8">
          
          {/* Priority Info Cards with Enhanced Styling */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-gradient-to-br from-blue-50 to-indigo-50 p-6 rounded-2xl border-2 border-blue-100 shadow-lg hover:shadow-xl transition-all duration-300">
              <div className="flex items-start gap-4">
                <div className="w-14 h-14 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-2xl flex items-center justify-center shadow-lg">
                  <User className="text-white w-7 h-7" />
                </div>
                <div className="text-right flex-1">
                  <h4 className="text-sm font-bold text-blue-600 mb-3 uppercase tracking-wide">פרטי הדייר</h4>
                  <p className="text-2xl font-bold text-gray-900 mb-2">{tenantName}</p>
                  <div className="flex items-center gap-2 justify-end mb-1">
                    <span className="text-sm font-medium text-gray-600">דירה {unitNumber}</span>
                    <Hash className="w-4 h-4 text-gray-400" />
                  </div>
                  <div className="flex items-center gap-2 justify-end">
                    <span className="text-xs font-medium text-gray-500">{projectName}</span>
                    <Building className="w-3 h-3 text-gray-400" />
                  </div>
                </div>
              </div>
            </div>
            
            <div className="bg-gradient-to-br from-purple-50 to-pink-50 p-6 rounded-2xl border-2 border-purple-100 shadow-lg hover:shadow-xl transition-all duration-300">
              <div className="flex items-start gap-4">
                <div className="w-14 h-14 bg-gradient-to-br from-purple-500 to-pink-600 rounded-2xl flex items-center justify-center shadow-lg">
                  <Tag className="text-white w-7 h-7" />
                </div>
                <div className="text-right flex-1">
                  <h4 className="text-sm font-bold text-purple-600 mb-3 uppercase tracking-wide">עדיפות</h4>
                  <div className="mb-3">
                    <span className={`px-4 py-2 rounded-xl text-lg font-bold ${getPriorityBadge(request.priority || 'medium')}`}>
                      {hebrewPriority}
                    </span>
                  </div>
                  <p className="text-xs text-gray-500 font-medium">
                    {request.priority === 'urgent' ? 'דורש טיפול מיידי' : 'ברמת עדיפות רגילה'}
                  </p>
                </div>
              </div>
            </div>
            
            <div className="bg-gradient-to-br from-green-50 to-emerald-50 p-6 rounded-2xl border-2 border-green-100 shadow-lg hover:shadow-xl transition-all duration-300">
              <div className="flex items-start gap-4">
                <div className="w-14 h-14 bg-gradient-to-br from-green-500 to-emerald-600 rounded-2xl flex items-center justify-center shadow-lg">
                  <Clock className="text-white w-7 h-7" />
                </div>
                <div className="text-right flex-1">
                  <h4 className="text-sm font-bold text-green-600 mb-3 uppercase tracking-wide">סטטוס הבקשה</h4>
                  <div className="mb-3">
                    <span className={`px-4 py-2 rounded-xl text-lg font-bold ${getStatusBadge(request.status || 'pending')}`}>
                      {hebrewStatus}
                    </span>
                  </div>
                  <p className="text-xs text-gray-500 font-medium">
                    {request.status === 'completed' ? 'הבקשה טופלה בהצלחה' : 'בתהליך טיפול'}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Enhanced Request Details Section */}
          <div className="bg-gradient-to-br from-gray-50 to-slate-50 border-2 border-gray-100 p-8 rounded-3xl shadow-lg">
            <h4 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-3 justify-end">
              <FileText className="text-purple-600 w-6 h-6" />
              פרטי הבקשה המלאים
            </h4>
            
            <div className="space-y-6">
              <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm">
                <h5 className="text-lg font-bold text-gray-700 mb-4 flex items-center gap-2 justify-end">
                  <Hash className="w-5 h-5 text-purple-500" />
                  נושא הבקשה
                </h5>
                <p className="text-xl font-bold text-gray-900 text-right leading-relaxed">
                  {request.title || 'ללא נושא'}
                </p>
              </div>
              
              <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm">
                <h5 className="text-lg font-bold text-gray-700 mb-4 flex items-center gap-2 justify-end">
                  <MessageSquare className="w-5 h-5 text-purple-500" />
                  תיאור מפורט
                </h5>
                <div className="bg-gray-50 p-4 rounded-xl border border-gray-100">
                  <p className="text-gray-800 leading-relaxed text-right whitespace-pre-wrap text-lg">
                    {request.description || 'אין תיאור מפורט זמין עבור בקשה זו.'}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Enhanced Metadata Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-gradient-to-br from-blue-50 to-cyan-50 p-6 rounded-2xl border-2 border-blue-100 shadow-lg">
              <div className="flex items-center gap-3 justify-end mb-4">
                <h5 className="text-lg font-bold text-blue-800">תאריך יצירה</h5>
                <CalendarDays className="text-blue-600 w-6 h-6" />
              </div>
              <p className="text-blue-900 font-bold text-right text-lg">
                {formatDate(request.created_at || '')}
              </p>
            </div>
            
            <div className="bg-gradient-to-br from-purple-50 to-pink-50 p-6 rounded-2xl border-2 border-purple-100 shadow-lg">
              <div className="flex items-center gap-3 justify-end mb-4">
                <h5 className="text-lg font-bold text-purple-800">קטגוריה</h5>
                <Zap className="text-purple-600 w-6 h-6" />
              </div>
              <p className="text-purple-900 font-bold text-right text-lg">
                {getCategoryName(request.category || 'other')}
              </p>
            </div>
            
            <div className="bg-gradient-to-br from-orange-50 to-amber-50 p-6 rounded-2xl border-2 border-orange-100 shadow-lg">
              <div className="flex items-center gap-3 justify-end mb-4">
                <h5 className="text-lg font-bold text-orange-800">עדכון אחרון</h5>
                <Clock className="text-orange-600 w-6 h-6" />
              </div>
              <p className="text-orange-900 font-bold text-right text-lg">
                {formatDate(request.updated_at || request.created_at || '')}
              </p>
            </div>
          </div>

          {/* Enhanced Image Section */}
          {request.image_url && (
            <div className="bg-gradient-to-br from-gray-50 to-slate-50 border-2 border-gray-100 p-8 rounded-3xl shadow-lg">
              <h4 className="text-2xl font-bold text-gray-900 mb-6 text-right flex items-center gap-3 justify-end">
                <FileText className="text-purple-600 w-6 h-6" />
                תמונה מצורפת
              </h4>
              <div className="text-center bg-white p-4 rounded-2xl border border-gray-200 shadow-sm">
                <img 
                  src={request.image_url} 
                  alt="תמונת הבקשה" 
                  className="max-w-full h-auto rounded-xl border-2 border-gray-200 shadow-lg mx-auto max-h-96 hover:scale-105 transition-transform duration-300"
                />
              </div>
            </div>
          )}
        </div>

        {/* Enhanced Footer */}
        <DialogFooter className="flex justify-start p-8 border-t-2 border-gray-100 bg-gradient-to-l from-gray-50 to-slate-50 rounded-b-3xl">
          <Button 
            onClick={onClose}
            className="h-14 px-8 bg-gradient-to-r from-gray-600 to-slate-700 hover:from-gray-700 hover:to-slate-800 text-white border-0 shadow-lg hover:shadow-xl transition-all duration-300 text-lg rounded-2xl flex items-center gap-3 font-bold hover:scale-105 active:scale-95"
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
