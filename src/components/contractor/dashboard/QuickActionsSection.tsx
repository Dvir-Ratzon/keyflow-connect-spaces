
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Plus, Send, BarChart3, Settings } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const QuickActionsSection = () => {
  const navigate = useNavigate();

  const actions = [
    {
      title: 'צור פרויקט חדש',
      description: 'הוסף פרויקט חדש למערכת',
      icon: <Plus className="h-5 w-5" />,
      onClick: () => navigate('/contractor/projects'),
      color: 'bg-blue-600 hover:bg-blue-700 text-white'
    },
    {
      title: 'שליחת הודעה לדיירים',
      description: 'שלח הודעה כללית לכל הדיירים',
      icon: <Send className="h-5 w-5" />,
      onClick: () => navigate('/contractor/announcements'),
      color: 'bg-green-600 hover:bg-green-700 text-white'
    },
    {
      title: 'צפייה בדוחות',
      description: 'סטטוס פרויקטים ודוחות ביצועים',
      icon: <BarChart3 className="h-5 w-5" />,
      onClick: () => navigate('/contractor/reports'),
      color: 'bg-purple-600 hover:bg-purple-700 text-white'
    },
    {
      title: 'ניהול חשבון',
      description: 'עדכון פרטים אישיים והגדרות',
      icon: <Settings className="h-5 w-5" />,
      onClick: () => navigate('/contractor/settings'),
      color: 'bg-gray-600 hover:bg-gray-700 text-white'
    }
  ];

  return (
    <Card className="h-full">
      <CardHeader className="pb-4">
        <CardTitle className="text-xl font-semibold text-right">פעולות מהירות</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {actions.map((action, index) => (
            <Button
              key={index}
              onClick={action.onClick}
              className={`h-auto p-4 ${action.color} flex flex-col items-center justify-center gap-3 hover:scale-105 transition-all duration-200`}
            >
              {action.icon}
              <div className="text-center">
                <div className="font-medium text-sm">{action.title}</div>
                <div className="text-xs opacity-90 mt-1">{action.description}</div>
              </div>
            </Button>
          ))}
        </div>
      </CardContent>
    </Card>
  );
};

export default QuickActionsSection;
