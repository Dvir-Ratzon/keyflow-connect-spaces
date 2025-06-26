
import React from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Calendar, FileText, MessageSquare, Wrench, ExternalLink, X } from 'lucide-react';
import { ActivityItem } from './ActivityItem';
import { formatDistanceToNow } from 'date-fns';
import { he } from 'date-fns/locale';

interface ActivityExpandedModalProps {
  activity: ActivityItem | null;
  isOpen: boolean;
  onClose: () => void;
  onNavigateToEntity: (activity: ActivityItem) => void;
}

const getActivityIcon = (type: string) => {
  switch (type) {
    case 'service_request':
      return <Wrench className="h-6 w-6 text-blue-600" />;
    case 'document_upload':
      return <FileText className="h-6 w-6 text-green-600" />;
    case 'announcement':
      return <MessageSquare className="h-6 w-6 text-orange-600" />;
    default:
      return <FileText className="h-6 w-6 text-gray-600" />;
  }
};

const getActivityColor = (type: string) => {
  switch (type) {
    case 'service_request':
      return 'text-blue-600 bg-blue-50';
    case 'document_upload':
      return 'text-green-600 bg-green-50';
    case 'announcement':
      return 'text-orange-600 bg-orange-50';
    default:
      return 'text-gray-600 bg-gray-50';
  }
};

export const ActivityExpandedModal: React.FC<ActivityExpandedModalProps> = ({
  activity,
  isOpen,
  onClose,
  onNavigateToEntity
}) => {
  if (!activity) return null;

  const formatDate = (dateString: string) => {
    return formatDistanceToNow(new Date(dateString), { 
      addSuffix: true, 
      locale: he 
    });
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl" dir="rtl">
        <DialogHeader>
          <div className="flex items-center justify-between">
            <DialogTitle className="flex items-center gap-3">
              <div className={`p-2 rounded-lg ${getActivityColor(activity.activity_type)}`}>
                {getActivityIcon(activity.activity_type)}
              </div>
              <span>{activity.title}</span>
            </DialogTitle>
            <Button variant="ghost" size="sm" onClick={onClose}>
              <X className="h-4 w-4" />
            </Button>
          </div>
        </DialogHeader>

        <div className="space-y-4">
          {/* Project Info */}
          {activity.projects && (
            <div className="flex items-center gap-2">
              <span className="text-sm font-medium text-gray-700">פרויקט:</span>
              <Badge variant="outline">{activity.projects.name}</Badge>
            </div>
          )}

          {/* Description */}
          {activity.description && (
            <div>
              <h4 className="text-sm font-medium text-gray-700 mb-2">תיאור:</h4>
              <p className="text-sm text-gray-600 bg-gray-50 p-3 rounded-lg text-right">
                {activity.description}
              </p>
            </div>
          )}

          {/* Metadata */}
          {activity.metadata && Object.keys(activity.metadata).length > 0 && (
            <div>
              <h4 className="text-sm font-medium text-gray-700 mb-2">פרטים נוספים:</h4>
              <div className="grid grid-cols-2 gap-2">
                {activity.metadata.status && (
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">סטטוס:</span>
                    <Badge variant="secondary">{activity.metadata.status}</Badge>
                  </div>
                )}
                {activity.metadata.priority && (
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">עדיפות:</span>
                    <Badge variant="secondary">{activity.metadata.priority}</Badge>
                  </div>
                )}
                {activity.metadata.file_size && (
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">גודל קובץ:</span>
                    <span className="text-sm text-gray-900">{formatFileSize(activity.metadata.file_size)}</span>
                  </div>
                )}
                {activity.metadata.file_type && (
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">סוג קובץ:</span>
                    <span className="text-sm text-gray-900">{activity.metadata.file_type}</span>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Content for announcements */}
          {activity.activity_type === 'announcement' && activity.metadata.content && (
            <div>
              <h4 className="text-sm font-medium text-gray-700 mb-2">תוכן ההודעה:</h4>
              <p className="text-sm text-gray-600 bg-gray-50 p-3 rounded-lg text-right">
                {activity.metadata.content}
              </p>
            </div>
          )}

          {/* Timestamp */}
          <div className="flex items-center gap-2 text-sm text-gray-500 pt-2 border-t">
            <Calendar className="h-4 w-4" />
            <span>{formatDate(activity.created_at)}</span>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex justify-end gap-2 pt-4 border-t">
          <Button variant="outline" onClick={onClose}>
            סגור
          </Button>
          {activity.related_entity_id && (
            <Button onClick={() => onNavigateToEntity(activity)}>
              <ExternalLink className="h-4 w-4 ml-2" />
              עבור לפריט
            </Button>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};
