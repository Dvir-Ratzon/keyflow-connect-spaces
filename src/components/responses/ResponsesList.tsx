
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Eye, EyeOff, Lock } from 'lucide-react';
import { ServiceRequestResponse } from '@/hooks/useServiceRequestResponses';
import { formatDateTime } from '@/lib/serviceRequestUtils';

interface ResponsesListProps {
  responses: ServiceRequestResponse[];
  isLoading?: boolean;
}

const ResponsesList = ({ responses, isLoading }: ResponsesListProps) => {
  if (isLoading) {
    return (
      <div className="space-y-4">
        {[1, 2, 3].map((i) => (
          <Card key={i} className="animate-pulse">
            <CardContent className="p-4">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 bg-gray-200 rounded-full"></div>
                <div className="flex-1 space-y-2">
                  <div className="h-4 bg-gray-200 rounded w-1/4"></div>
                  <div className="h-16 bg-gray-200 rounded"></div>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  if (responses.length === 0) {
    return (
      <Card>
        <CardContent className="p-8 text-center">
          <p className="text-gray-500">אין תגובות עדיין</p>
        </CardContent>
      </Card>
    );
  }

  const getUserDisplayName = (response: ServiceRequestResponse) => {
    return response.profiles?.full_name || 
           response.profiles?.email?.split('@')[0] || 
           'משתמש';
  };

  const getUserInitials = (response: ServiceRequestResponse) => {
    const name = getUserDisplayName(response);
    return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  };

  const getRoleBadge = (role: string) => {
    switch (role) {
      case 'contractor':
        return <Badge variant="outline" className="text-blue-600 border-blue-200">קבלן</Badge>;
      case 'tenant':
        return <Badge variant="outline" className="text-green-600 border-green-200">דייר</Badge>;
      case 'admin':
        return <Badge variant="outline" className="text-purple-600 border-purple-200">מנהל</Badge>;
      default:
        return null;
    }
  };

  return (
    <div className="space-y-4">
      {responses.map((response) => (
        <Card key={response.id} className={`${response.is_internal ? 'border-orange-200 bg-orange-50' : ''}`}>
          <CardContent className="p-4">
            <div className="flex items-start gap-3" dir="rtl">
              <Avatar className="w-10 h-10">
                <AvatarFallback className="text-sm">
                  {getUserInitials(response)}
                </AvatarFallback>
              </Avatar>
              
              <div className="flex-1 space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-right">
                      {getUserDisplayName(response)}
                    </span>
                    {response.profiles?.role && getRoleBadge(response.profiles.role)}
                  </div>
                  
                  <div className="flex items-center gap-2 text-sm text-gray-500">
                    {response.is_internal && (
                      <div className="flex items-center gap-1 text-orange-600">
                        <Lock className="w-3 h-3" />
                        <span>פנימי</span>
                      </div>
                    )}
                    
                    {!response.is_tenant_visible && (
                      <div className="flex items-center gap-1 text-red-600">
                        <EyeOff className="w-3 h-3" />
                        <span>לא גלוי לדייר</span>
                      </div>
                    )}
                    
                    {response.is_tenant_visible && !response.is_internal && (
                      <div className="flex items-center gap-1 text-gray-500">
                        <Eye className="w-3 h-3" />
                        <span>גלוי לכולם</span>
                      </div>
                    )}
                    
                    <span>{formatDateTime(response.created_at)}</span>
                  </div>
                </div>
                
                <div className="bg-white rounded-lg p-3 border text-right whitespace-pre-wrap">
                  {response.message}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
};

export default ResponsesList;
