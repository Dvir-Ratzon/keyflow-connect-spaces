
// Quick action buttons grid for contractor dashboard
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Plus, Folder, Wrench, Bell, Users } from 'lucide-react';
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
      icon: <Plus className="h-6 w-6" />,
      onClick: onCreateProject,
      variant: 'default' as const
    },
    {
      title: 'צפה בפרויקטים',
      icon: <Folder className="h-6 w-6" />,
      onClick: () => navigate('/contractor/projects'),
      variant: 'outline' as const
    },
    {
      title: 'קריאות שירות',
      icon: <Wrench className="h-6 w-6" />,
      onClick: () => navigate('/contractor/service-requests'),
      variant: 'outline' as const
    },
    {
      title: 'שלח הודעה',
      icon: <Bell className="h-6 w-6" />,
      onClick: onSendAnnouncement,
      variant: 'outline' as const
    },
    {
      title: 'דיירים',
      icon: <Users className="h-6 w-6" />,
      onClick: () => navigate('/contractor/tenants'),
      variant: 'outline' as const
    }
  ];

  return (
    <Card>
      <CardContent className="p-6">
        <h3 className="text-lg font-semibold mb-4 text-right">פעולות מהירות</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {actions.map((action, index) => (
            <Button
              key={index}
              variant={action.variant}
              onClick={action.onClick}
              className="h-16 flex flex-col gap-2 hover:scale-105 transition-transform"
            >
              {action.icon}
              <span className="text-sm">{action.title}</span>
            </Button>
          ))}
        </div>
      </CardContent>
    </Card>
  );
};

export default QuickActions;
