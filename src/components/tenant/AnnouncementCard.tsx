
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Building, Calendar, Paperclip } from 'lucide-react';
import { formatDateTime } from '@/lib/serviceRequestUtils';
import AttachmentsList from '@/components/shared/AttachmentsList';

interface AnnouncementCardProps {
  announcement: {
    id: string;
    title: string;
    content: string;
    created_at: string;
    target_tenant_id: string | null;
    project?: {
      name: string;
    };
    announcement_files?: Array<{
      id: string;
      file_name: string;
      file_url: string;
      file_type: string | null;
      file_size: number | null;
    }>;
  };
}

export const AnnouncementCard = React.memo(({ announcement }: AnnouncementCardProps) => {
  return (
    <Card className="bg-white shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
      <CardHeader>
        <div className="flex justify-between items-start">
          <div className="text-right">
            <CardTitle className="text-xl">{announcement.title}</CardTitle>
            <div className="flex items-center gap-2 text-sm text-gray-600 mt-1">
              <Building className="h-4 w-4" />
              <span>{announcement.project?.name}</span>
            </div>
          </div>
          <Badge variant="outline" className={
            announcement.target_tenant_id 
              ? 'bg-purple-100 text-purple-800 border-purple-200' 
              : 'bg-green-100 text-green-800 border-green-200'
          }>
            {announcement.target_tenant_id ? 'פרטי' : 'כללי'}
          </Badge>
        </div>
      </CardHeader>
      <CardContent>
        <div className="bg-gray-50 rounded-lg p-4 mb-4">
          <p className="text-gray-700 whitespace-pre-wrap leading-relaxed">{announcement.content}</p>
        </div>
        
        {/* קבצים מצורפים */}
        {announcement.announcement_files && announcement.announcement_files.length > 0 && (
          <div className="mb-4">
            <div className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
              <Paperclip className="h-4 w-4" />
              קבצים מצורפים
            </div>
            <AttachmentsList files={announcement.announcement_files} />
          </div>
        )}
        
        <div className="flex items-center gap-2 text-sm text-gray-500">
          <Calendar className="h-4 w-4" />
          <span>{formatDateTime(announcement.created_at)}</span>
        </div>
      </CardContent>
    </Card>
  );
});

AnnouncementCard.displayName = 'AnnouncementCard';
