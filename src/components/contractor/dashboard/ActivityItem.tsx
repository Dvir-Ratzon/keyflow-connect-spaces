import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Calendar, FileText, MessageSquare, Wrench } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { he } from 'date-fns/locale';

export interface ActivityItem {
  id: string;
  contractor_id: string;
  project_id: string;
  activity_type: 'service_request' | 'document_upload' | 'announcement';
  title: string;
  description: string | null;
  metadata: {
    status?: string;
    priority?: string;
    category_id?: string;
    file_size?: number;
    file_type?: string;
    content?: string;
  };
  created_at: string;
  related_entity_id: string | null;
  related_entity_type: 'service_request' | 'document' | 'announcement' | null;
  is_viewed: boolean;
  projects?: {
    name: string;
  };
}

interface ActivityItemComponentProps {
  activity: ActivityItem;
  onClick: (activity: ActivityItem) => void;
}

const getActivityIcon = (type: string) => {
  switch (type) {
    case 'service_request':
      return <Wrench className="h-5 w-5 text-blue-600" />;
    case 'document_upload':
      return <FileText className="h-5 w-5 text-green-600" />;
    case 'announcement':
      return <MessageSquare className="h-5 w-5 text-orange-600" />;
    default:
      return <FileText className="h-5 w-5 text-gray-600" />;
  }
};

const getActivityColor = (type: string) => {
  switch (type) {
    case 'service_request':
      return 'border-r-blue-200 bg-blue-50';
    case 'document_upload':
      return 'border-r-green-200 bg-green-50';
    case 'announcement':
      return 'border-r-orange-200 bg-orange-50';
    default:
      return 'border-r-gray-200 bg-gray-50';
  }
};

export const ActivityItemComponent: React.FC<ActivityItemComponentProps> = ({ activity, onClick }) => {
  const formatDate = (dateString: string) => {
    return formatDistanceToNow(new Date(dateString), { 
      addSuffix: true, 
      locale: he 
    });
  };

  return (
    <Card 
      className={`cursor-pointer transition-all duration-200 hover:scale-[1.02] hover:shadow-md border-r-4 ${getActivityColor(activity.activity_type)} ${!activity.is_viewed ? 'ring-2 ring-blue-100' : ''} rounded-xl shadow-sm mb-2 relative`}
      onClick={() => onClick(activity)}
      dir="rtl"
    >
      <CardContent className="flex flex-col justify-between p-5 min-h-[90px]" style={{position: 'relative'}}>
        <div className="flex flex-row-reverse items-start gap-3 min-w-0">
          <div className="flex-shrink-0 mt-1">
            {getActivityIcon(activity.activity_type)}
          </div>
          <div className="flex-1 min-w-0 text-right">
            <div className="flex flex-row-reverse items-center gap-2 mb-1 w-full">
              <h4 className="text-base font-bold text-gray-900 truncate flex-1 text-right">
                {activity.title}
              </h4>
              {!activity.is_viewed && (
                <Badge variant="default" className="text-xs bg-blue-500 whitespace-nowrap">
                  חדש
                </Badge>
              )}
            </div>
            {activity.projects && (
              <div className="mb-1">
                <Badge variant="secondary" className="text-xs whitespace-nowrap">
                  {activity.projects.name}
                </Badge>
              </div>
            )}
            {activity.description && (
              <p className="text-sm text-gray-700 mt-1 whitespace-pre-line break-words">
                {activity.description}
              </p>
            )}
          </div>
        </div>
        <div className="flex flex-row-reverse items-center gap-2 text-xs text-gray-500 min-w-fit absolute left-5 bottom-4">
          <Calendar className="h-3 w-3" />
          <span>{formatDate(activity.created_at)}</span>
        </div>
      </CardContent>
    </Card>
  );
};
