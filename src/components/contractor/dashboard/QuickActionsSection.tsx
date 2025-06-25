
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Plus, Send, BarChart3, Settings, Zap } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const QuickActionsSection = () => {
  const navigate = useNavigate();

  const actions = [
    {
      title: 'צור פרויקט חדש',
      description: 'הוסף פרויקט חדש למערכת',
      icon: <Plus className="h-5 w-5" />,
      onClick: () => navigate('/contractor/projects'),
      color: 'bg-blue-600 hover:bg-blue-700 text-white shadow-lg hover:shadow-xl',
      iconBg: 'bg-blue-500'
    },
    {
      title: 'שלח הודעה',
      description: 'שלח הודעה כללית לדיירים',
      icon: <Send className="h-5 w-5" />,
      onClick: () => navigate('/contractor/announcements'),
      color: 'bg-green-600 hover:bg-green-700 text-white shadow-lg hover:shadow-xl',
      iconBg: 'bg-green-500'
    },
    {
      title: 'צפה בדוחות',
      description: 'סטטוס פרויקטים ודוחות',
      icon: <BarChart3 className="h-5 w-5" />,
      onClick: () => navigate('/contractor/service-requests'),
      color: 'bg-purple-600 hover:bg-purple-700 text-white shadow-lg hover:shadow-xl',
      iconBg: 'bg-purple-500'
    },
    {
      title: 'הגדרות חשבון',
      description: 'עדכון פרטים והגדרות',
      icon: <Settings className="h-5 w-5" />,
      onClick: () => navigate('/contractor/settings'),
      color: 'bg-gray-600 hover:bg-gray-700 text-white shadow-lg hover:shadow-xl',
      iconBg: 'bg-gray-500'
    }
  ];

  return (
    <Card className="h-full shadow-sm border-gray-200" dir="rtl">
      <CardHeader className="pb-4 border-b border-gray-100">
        <CardTitle className="text-xl font-semibold text-right text-gray-900 flex items-center justify-end gap-2" dir="rtl">
          פעולות מהירות
          <Zap className="h-5 w-5 text-blue-600" />
        </CardTitle>
      </CardHeader>
      <CardContent className="p-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {actions.map((action, index) => (
            <Button
              key={index}
              onClick={action.onClick}
              className={`h-auto p-6 ${action.color} flex flex-col items-center justify-center gap-4 hover:scale-105 transition-all duration-200 rounded-xl text-center`}
              dir="rtl"
            >
              <div className={`p-3 ${action.iconBg} rounded-lg`}>
                {action.icon}
              </div>
              <div className="text-center">
                <div className="font-semibold text-sm mb-1">{action.title}</div>
                <div className="text-xs opacity-90 leading-relaxed">{action.description}</div>
              </div>
            </Button>
          ))}
        </div>
      </CardContent>
    </Card>
  );
};

export default QuickActionsSection;
