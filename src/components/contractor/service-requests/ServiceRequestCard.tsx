
import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Calendar, User, Building, Eye, AlertCircle, MapPin, Wrench, Zap, Droplets, Wind, Home, Paintbrush, Sparkles } from 'lucide-react';
import { Database } from '@/integrations/supabase/types';

type ServiceRequestStatus = Database['public']['Enums']['service_request_status'];
type ServiceRequestPriority = Database['public']['Enums']['service_request_priority'];

interface ServiceRequest {
  id: string;
  title: string;
  description: string;
  status: ServiceRequestStatus;
  priority: ServiceRequestPriority;
  category: string;
  created_at: string;
  tenant_id: string;
  project_id: string;
}

interface ServiceRequestCardProps {
  request: ServiceRequest;
  displayIndex: number;
  tenantName: string;
  unitNumber: string;
  projectName: string;
  onStatusChange: (requestId: string, status: string) => void;
  onViewRequest: (requestId: string) => void;
}

// Enhanced Hebrew mappings with icons
const statusMapping: Record<ServiceRequestStatus, { label: string; icon: string; }> = {
  'pending': { label: 'פתוח', icon: '👁' },
  'in_progress': { label: 'בטיפול', icon: '🕒' },
  'completed': { label: 'הושלם', icon: '✅' },
  'cancelled': { label: 'בוטל', icon: '❌' }
};

const priorityMapping: Record<ServiceRequestPriority, string> = {
  'urgent': 'דחוף',
  'high': 'גבוה',
  'medium': 'בינוני', 
  'low': 'נמוך'
};

const categoryMapping: Record<string, { label: string; icon: React.ComponentType<any> }> = {
  'electricity': { label: 'חשמל', icon: Zap },
  'plumbing': { label: 'אינסטלציה', icon: Droplets },
  'hvac': { label: 'מיזוג אוויר', icon: Wind },
  'gas': { label: 'גז', icon: Wrench },
  'dampness': { label: 'לחות', icon: Droplets },
  'windows': { label: 'חלונות', icon: Home },
  'doors': { label: 'דלתות', icon: Home },
  'cleaning': { label: 'ניקיון', icon: Sparkles },
  'painting': { label: 'צביעה', icon: Paintbrush },
  'other': { label: 'אחר', icon: Wrench }
};

// Enhanced status styling with more visual differentiation
const getStatusConfig = (status: string) => {
  const configs = {
    'פתוח': { 
      color: 'bg-amber-50 text-amber-800 border-amber-300 shadow-md',
      iconColor: 'text-amber-600',
      bgGradient: 'bg-gradient-to-r from-amber-50 to-orange-50'
    },
    'בטיפול': { 
      color: 'bg-blue-50 text-blue-800 border-blue-300 shadow-md',
      iconColor: 'text-blue-600',
      bgGradient: 'bg-gradient-to-r from-blue-50 to-indigo-50'
    },
    'הושלם': { 
      color: 'bg-green-50 text-green-800 border-green-300 shadow-md',
      iconColor: 'text-green-600',
      bgGradient: 'bg-gradient-to-r from-green-50 to-emerald-50'
    },
    'בוטל': { 
      color: 'bg-gray-50 text-gray-800 border-gray-300 shadow-md',
      iconColor: 'text-gray-600',
      bgGradient: 'bg-gradient-to-r from-gray-50 to-slate-50'
    }
  };
  return configs[status as keyof typeof configs] || configs['פתוח'];
};

// Enhanced priority styling
const getPriorityConfig = (priority: string) => {
  const configs = {
    'דחוף': { 
      color: 'bg-red-50 text-red-800 border-red-400 shadow-lg',
      iconColor: 'text-red-600',
      bgGradient: 'bg-gradient-to-r from-red-50 to-pink-50',
      pulse: 'animate-pulse'
    },
    'גבוה': { 
      color: 'bg-orange-50 text-orange-800 border-orange-300 shadow-md',
      iconColor: 'text-orange-600',
      bgGradient: 'bg-gradient-to-r from-orange-50 to-amber-50',
      pulse: ''
    },
    'בינוני': { 
      color: 'bg-yellow-50 text-yellow-800 border-yellow-300 shadow-sm',
      iconColor: 'text-yellow-600',
      bgGradient: 'bg-gradient-to-r from-yellow-50 to-amber-50',
      pulse: ''
    },
    'נמוך': { 
      color: 'bg-gray-50 text-gray-700 border-gray-200 shadow-sm',
      iconColor: 'text-gray-500',
      bgGradient: 'bg-gradient-to-r from-gray-50 to-slate-50',
      pulse: ''
    }
  };
  return configs[priority as keyof typeof configs] || configs['בינוני'];
};

const ServiceRequestCard: React.FC<ServiceRequestCardProps> = ({
  request,
  displayIndex,
  tenantName,
  unitNumber,
  projectName,
  onStatusChange,
  onViewRequest
}) => {
  const hebrewStatus = statusMapping[request.status as ServiceRequestStatus]?.label || request.status;
  const statusEmoji = statusMapping[request.status as ServiceRequestStatus]?.icon || '👁';
  const hebrewPriority = priorityMapping[request.priority as ServiceRequestPriority] || request.priority;
  
  const statusConfig = getStatusConfig(hebrewStatus);
  const priorityConfig = getPriorityConfig(hebrewPriority);
  const categoryInfo = categoryMapping[request.category || 'other'];
  const CategoryIcon = categoryInfo.icon;

  return (
    <Card className={`hover:shadow-2xl transition-all duration-300 border-2 border-gray-100 ${priorityConfig.bgGradient} ${request.priority === 'urgent' ? 'ring-2 ring-red-300' : ''}`}>
      <CardContent className="p-8">
        
        {/* Header with Request Number and Priority */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-xl flex items-center justify-center shadow-lg">
              <span className="text-white font-bold text-lg">#{displayIndex}</span>
            </div>
            <div className={`px-4 py-2 rounded-xl font-bold text-sm border-2 ${priorityConfig.color} ${priorityConfig.pulse}`}>
              <AlertCircle className={`w-4 h-4 inline-block ml-2 ${priorityConfig.iconColor}`} />
              {hebrewPriority}
            </div>
          </div>
          <div className={`px-4 py-2 rounded-xl font-bold text-sm border-2 ${statusConfig.color}`}>
            <span className="text-xl ml-2">{statusEmoji}</span>
            {hebrewStatus}
          </div>
        </div>

        {/* Tenant and Location Info */}
        <div className="bg-white bg-opacity-60 rounded-xl p-4 mb-6 border border-gray-200">
          <div className="grid grid-cols-2 gap-4">
            <div className="text-right">
              <div className="flex items-center gap-2 mb-2 justify-end">
                <span className="font-bold text-gray-900 text-lg">{tenantName}</span>
                <User className="w-5 h-5 text-blue-600" />
              </div>
              <div className="flex items-center gap-2 justify-end">
                <span className="text-gray-600">דירה {unitNumber}</span>
                <Building className="w-4 h-4 text-gray-500" />
              </div>
            </div>
            <div className="text-right">
              <div className="flex items-center gap-2 mb-2 justify-end">
                <span className="font-semibold text-gray-800">{projectName}</span>
                <MapPin className="w-4 h-4 text-green-600" />
              </div>
              <div className="flex items-center gap-2 justify-end">
                <span className="text-gray-600">{categoryInfo.label}</span>
                <CategoryIcon className="w-4 h-4 text-purple-600" />
              </div>
            </div>
          </div>
        </div>

        {/* Request Title and Description */}
        <div className="mb-6">
          <h3 className="font-bold text-xl text-gray-900 mb-3 text-right line-clamp-2">
            {request.title || 'ללא כותרת'}
          </h3>
          <p className="text-gray-700 text-right line-clamp-3 leading-relaxed bg-gray-50 p-4 rounded-lg">
            {request.description}
          </p>
        </div>

        {/* Date and Actions */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-gray-600">
            <Calendar className="w-4 h-4" />
            <span className="font-medium">{new Date(request.created_at || '').toLocaleDateString('he-IL')}</span>
          </div>
          
          <div className="flex gap-3">
            {/* Status Update Button */}
            <Select value={request.status} onValueChange={(value) => onStatusChange(request.id, value)}>
              <SelectTrigger className={`h-10 px-4 border-2 ${statusConfig.color} hover:shadow-lg transition-all`}>
                <span className="text-lg ml-1">{statusEmoji}</span>
                <span>{hebrewStatus}</span>
              </SelectTrigger>
              <SelectContent className="z-50 bg-white border-2 shadow-2xl">
                <SelectItem value="pending">👁 פתוח</SelectItem>
                <SelectItem value="in_progress">🕒 בטיפול</SelectItem>
                <SelectItem value="completed">✅ הושלם</SelectItem>
                <SelectItem value="cancelled">❌ בוטל</SelectItem>
              </SelectContent>
            </Select>

            {/* View Details Button */}
            <Button
              onClick={() => onViewRequest(request.id)}
              className="h-10 px-6 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white font-bold shadow-lg hover:shadow-xl transition-all duration-200"
            >
              <Eye className="w-4 h-4 ml-2" />
              צפייה מלאה
            </Button>
          </div>
        </div>

      </CardContent>
    </Card>
  );
};

export default ServiceRequestCard;
