
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { AlertCircle, MessageSquare } from 'lucide-react';
import { formatDate } from 'date-fns';
import { he } from 'date-fns/locale';
import { Spinner } from '@/components/ui/spinner';

const TenantImportantMessages = () => {
  const { profile } = useAuth();

  const { data: messages, isLoading } = useQuery({
    queryKey: ['tenant-important-messages', profile?.id],
    queryFn: async () => {
      if (!profile?.id) return [];

      // Get tenant's projects
      const { data: projectTenants } = await supabase
        .from('project_tenants')
        .select('project_id')
        .eq('tenant_id', profile.id);

      if (!projectTenants?.length) return [];

      const projectIds = projectTenants.map(pt => pt.project_id);

      // Get recent unread announcements with proper relationship specification
      const { data: announcements } = await supabase
        .from('announcements')
        .select(`
          id,
          title,
          content,
          created_at,
          priority,
          profiles!announcements_contractor_id_fkey (
            company_name,
            full_name
          )
        `)
        .in('project_id', projectIds)
        .is('target_tenant_id', null) // Public announcements
        .order('created_at', { ascending: false })
        .limit(5);

      return announcements || [];
    },
    enabled: !!profile?.id,
    staleTime: 2 * 60 * 1000, // 2 minutes
  });

  const formatMessageDate = (dateString: string) => {
    try {
      const date = new Date(dateString);
      return formatDate(date, 'dd/MM/yyyy HH:mm', { locale: he });
    } catch {
      return 'תאריך לא זמין';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high':
        return 'border-r-red-500 bg-red-50';
      case 'urgent':
        return 'border-r-red-600 bg-red-100';
      default:
        return 'border-r-blue-500 bg-blue-50';
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-right flex flex-row-reverse items-center gap-2">
          <MessageSquare className="h-5 w-5" />
          הודעות חשובות
        </CardTitle>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="flex justify-center py-8">
            <Spinner />
          </div>
        ) : messages?.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            <MessageSquare className="h-12 w-12 mx-auto mb-4 text-gray-300" />
            <p>אין הודעות חדשות</p>
          </div>
        ) : (
          <div className="space-y-4">
            {messages?.map((message) => (
              <div key={message.id} 
                   className={`border-r-4 p-4 rounded-lg ${getPriorityColor(message.priority || 'normal')}`}>
                <div className="flex flex-row-reverse items-start justify-between mb-2">
                  <div className="text-right flex-1">
                    <h4 className="font-semibold text-gray-900 mb-1">
                      {message.title}
                    </h4>
                    <p className="text-sm text-gray-600 mb-2 line-clamp-2">
                      {message.content}
                    </p>
                  </div>
                  {(message.priority === 'high' || message.priority === 'urgent') && (
                    <AlertCircle className="h-5 w-5 text-red-500 flex-shrink-0 mr-2" />
                  )}
                </div>
                <div className="flex flex-row-reverse items-center justify-between text-xs text-gray-500">
                  <span>{formatMessageDate(message.created_at)}</span>
                  <span>
                    מאת: {message.profiles?.company_name || message.profiles?.full_name || 'הקבלן'}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default TenantImportantMessages;
