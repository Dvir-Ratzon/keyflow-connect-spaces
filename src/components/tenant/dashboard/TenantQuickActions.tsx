import { Link } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Plus, MessageSquare, FileText } from 'lucide-react';

const TenantQuickActions = () => {
  const actions = [
    {
      title: 'פנייה חדשה',
      icon: Plus,
      href: '/tenant/service-requests',
      color: 'text-blue-600',
      bgColor: 'bg-blue-50'
    },
    {
      title: 'הודעות',
      icon: MessageSquare,
      href: '/tenant/announcements',
      color: 'text-green-600',
      bgColor: 'bg-green-50'
    },
    {
      title: 'מסמכים',
      icon: FileText,
      href: '/tenant/documents',
      color: 'text-purple-600',
      bgColor: 'bg-purple-50'
    }
  ];

  return (
    <Card className="h-full min-h-[220px]">
      <CardHeader className="pb-4">
        <CardTitle className="text-right text-lg">פעולות מהירות</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {actions.map((action, index) => (
          <Link key={index} to={action.href} className="block">
            <div className="flex flex-row items-center gap-3 p-3 rounded-lg border border-gray-100 hover:border-gray-200 hover:bg-gray-50 transition-all cursor-pointer">
              <span className="text-sm font-medium text-gray-700">{action.title}</span>
              <div className={`${action.bgColor} p-2 rounded-lg`}>
                <action.icon className={`h-4 w-4 ${action.color}`} />
              </div>
            </div>
          </Link>
        ))}
      </CardContent>
    </Card>
  );
};

export default TenantQuickActions;
