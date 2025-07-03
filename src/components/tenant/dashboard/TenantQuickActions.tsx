
import { Link } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Plus, MessageSquare, FileText, Zap } from 'lucide-react';

const TenantQuickActions = () => {
  const actions = [
    {
      title: 'פנייה חדשה',
      description: 'צור פנייה חדשה לשירות',
      icon: Plus,
      href: '/tenant/service-requests',
      color: 'from-blue-500 to-blue-600',
      bgColor: 'bg-blue-50'
    },
    {
      title: 'הודעות מהקבלן',
      description: 'צפה בהודעות מהקבלן',
      icon: MessageSquare,
      href: '/tenant/announcements',
      color: 'from-green-500 to-green-600',
      bgColor: 'bg-green-50'
    },
    {
      title: 'המסמכים שלי',
      description: 'נהל את המסמכים שלך',
      icon: FileText,
      href: '/tenant/documents',
      color: 'from-purple-500 to-purple-600',
      bgColor: 'bg-purple-50'
    }
  ];

  return (
    <Card className="mb-6">
      <CardHeader>
        <CardTitle className="text-right flex flex-row-reverse items-center gap-2">
          <Zap className="h-5 w-5" />
          פעולות מהירות
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {actions.map((action, index) => (
            <Link key={index} to={action.href} className="block">
              <div className="group border border-gray-200 rounded-lg p-4 hover:shadow-md transition-all hover:border-gray-300">
                <div className="flex flex-row-reverse items-center gap-3">
                  <div className="text-right flex-1">
                    <h3 className="font-semibold text-gray-900 group-hover:text-blue-600 transition-colors">
                      {action.title}
                    </h3>
                    <p className="text-sm text-gray-600 mt-1">
                      {action.description}
                    </p>
                  </div>
                  <div className={`${action.bgColor} p-3 rounded-lg group-hover:scale-110 transition-transform`}>
                    <action.icon className="h-5 w-5 text-gray-700" />
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </CardContent>
    </Card>
  );
};

export default TenantQuickActions;
