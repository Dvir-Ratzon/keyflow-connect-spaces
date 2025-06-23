
// Quick action buttons grid for contractor dashboard
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Plus, Folder, Wrench, Bell, Users, Zap } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

interface QuickActionsProps {
  onCreateProject: () => void;
  onSendAnnouncement: () => void;
}

const QuickActions = ({ onCreateProject, onSendAnnouncement }: QuickActionsProps) => {
  const navigate = useNavigate();

  const actions = [
    {
      title: 'צור פרויקט',
      icon: <Plus className="h-5 w-5" />,
      onClick: onCreateProject,
      variant: 'default' as const,
      color: 'bg-blue-600 hover:bg-blue-700 text-white'
    },
    {
      title: 'קריאות שירות',
      icon: <Wrench className="h-5 w-5" />,
      onClick: () => navigate('/contractor/service-requests'),
      variant: 'outline' as const,
      color: 'border-blue-200 hover:bg-blue-50 text-blue-700'
    },
    {
      title: 'שלח הודעה',
      icon: <Bell className="h-5 w-5" />,
      onClick: onSendAnnouncement,
      variant: 'outline' as const,
      color: 'border-orange-200 hover:bg-orange-50 text-orange-700'
    },
    {
      title: 'נהל דיירים',
      icon: <Users className="h-5 w-5" />,
      onClick: () => navigate('/contractor/tenants'),
      variant: 'outline' as const,
      color: 'border-purple-200 hover:bg-purple-50 text-purple-700'
    }
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg font-semibold text-right flex items-center gap-2">
          <Zap className="h-5 w-5 text-gray-600" />
          פעולות מהירות
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {actions.map((action, index) => (
            <Button
              key={index}
              variant={action.variant}
              onClick={action.onClick}
              className={`h-20 flex flex-col gap-2 transition-all duration-200 ${action.color}`}
            >
              {action.icon}
              <span className="text-xs font-medium text-center leading-tight">{action.title}</span>
            </Button>
          ))}
        </div>
      </CardContent>
    </Card>
  );
};

export default QuickActions;
