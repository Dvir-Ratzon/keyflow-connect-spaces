
import { useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { 
  Building2, 
  Users, 
  Wrench, 
  Bell, 
  Settings,
  ChevronDown,
  Clock,
  AlertTriangle
} from 'lucide-react';

// Mock data
const mockProjects = [
  {
    id: '1',
    name: 'רחוב הרצל 15',
    address: 'רחוב הרצל 15, תל אביב',
    tenantCount: 24,
    pendingRequests: 8,
    urgentRequests: 2
  },
  {
    id: '2', 
    name: 'שכונת נווה צדק',
    address: 'רחוב שבזי 12, תל אביב',
    tenantCount: 18,
    pendingRequests: 3,
    urgentRequests: 1
  },
  {
    id: '3',
    name: 'מתחם הבורסה',
    address: 'רחוב אחד העם 9, תל אביב', 
    tenantCount: 42,
    pendingRequests: 12,
    urgentRequests: 4
  }
];

const mockRecentActivity = [
  {
    id: '1',
    type: 'service_request',
    title: 'קריאת שירות חדשה',
    description: 'בעיה בצנרת - דירה 12',
    time: 'לפני 10 דקות',
    urgent: true
  },
  {
    id: '2',
    type: 'update_sent',
    title: 'עדכון נשלח',
    description: 'הודעה על עבודות תחזוקה',
    time: 'לפני שעה',
    urgent: false
  },
  {
    id: '3',
    type: 'request_completed',
    title: 'קריאה הושלמה',
    description: 'תיקון חשמל - דירה 8',
    time: 'לפני 2 שעות',
    urgent: false
  }
];

const ContractorHomePage = () => {
  const { profile } = useAuth();
  const [selectedProjectId, setSelectedProjectId] = useState(mockProjects[0].id);
  
  const selectedProject = mockProjects.find(p => p.id === selectedProjectId) || mockProjects[0];

  const getActivityIcon = (type: string, urgent: boolean) => {
    switch (type) {
      case 'service_request':
        return urgent ? 
          <AlertTriangle className="h-4 w-4 text-red-500" /> : 
          <Wrench className="h-4 w-4 text-blue-500" />;
      case 'update_sent':
        return <Bell className="h-4 w-4 text-green-500" />;
      case 'request_completed':
        return <Wrench className="h-4 w-4 text-gray-500" />;
      default:
        return <Clock className="h-4 w-4 text-gray-500" />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50" dir="rtl">
      <div className="max-w-7xl mx-auto p-4 md:p-6 space-y-6">
        
        {/* Project Selector */}
        <div className="bg-white rounded-lg p-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900">בחר פרויקט לעבודה</h2>
          </div>
          
          <Select value={selectedProjectId} onValueChange={setSelectedProjectId}>
            <SelectTrigger className="w-full text-right">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {mockProjects.map((project) => (
                <SelectItem key={project.id} value={project.id}>
                  <div className="text-right">
                    <div className="font-medium">{project.name}</div>
                    <div className="text-sm text-gray-500">{project.address} • {project.tenantCount} דיירים</div>
                  </div>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Project Information Card */}
        <Card className="bg-gradient-to-r from-blue-50 to-indigo-50 border-blue-200">
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <Building2 className="h-8 w-8 text-blue-600" />
              <div className="text-right">
                <h3 className="text-xl font-bold text-gray-900">{selectedProject.name}</h3>
                <p className="text-gray-600">{selectedProject.address}</p>
                <p className="text-sm text-blue-600 mt-1">{selectedProject.tenantCount} דיירים פעילים</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Primary Actions */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Button 
            size="lg" 
            className="h-16 text-lg font-semibold bg-blue-600 hover:bg-blue-700 relative"
            onClick={() => console.log('Navigate to service requests')}
          >
            <Wrench className="h-6 w-6 ml-3" />
            קריאות שירות
            {selectedProject.pendingRequests > 0 && (
              <Badge className="absolute -top-2 -left-2 bg-red-500 text-white min-w-[24px] h-6 rounded-full flex items-center justify-center text-xs">
                {selectedProject.pendingRequests}
              </Badge>
            )}
          </Button>
          
          <Button 
            variant="outline" 
            size="lg" 
            className="h-16 text-lg font-semibold border-blue-200 text-blue-700 hover:bg-blue-50"
            onClick={() => console.log('Send update')}
          >
            <Bell className="h-6 w-6 ml-3" />
            שלח עדכון
          </Button>
        </div>

        {/* Metrics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card 
            className="cursor-pointer hover:shadow-md transition-shadow border-orange-200 bg-orange-50"
            onClick={() => console.log('Navigate to pending requests')}
          >
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div className="text-right">
                  <p className="text-sm font-medium text-orange-700">קריאות ממתינות</p>
                  <p className="text-3xl font-bold text-orange-900">{selectedProject.pendingRequests}</p>
                </div>
                <div className="h-12 w-12 bg-orange-100 rounded-lg flex items-center justify-center">
                  <Clock className="h-6 w-6 text-orange-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card 
            className="cursor-pointer hover:shadow-md transition-shadow border-red-200 bg-red-50"
            onClick={() => console.log('Navigate to urgent requests')}
          >
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div className="text-right">
                  <p className="text-sm font-medium text-red-700">קריאות דחופות</p>
                  <p className="text-3xl font-bold text-red-900">{selectedProject.urgentRequests}</p>
                </div>
                <div className="h-12 w-12 bg-red-100 rounded-lg flex items-center justify-center">
                  <AlertTriangle className="h-6 w-6 text-red-600" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Recent Activity */}
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <button 
                className="text-sm text-blue-600 hover:text-blue-800 hover:underline"
                onClick={() => console.log('Navigate to all activities')}
              >
                צפה בכל הפעילויות
              </button>
              <h3 className="text-lg font-semibold text-gray-900">פעילות אחרונה</h3>
            </div>
            
            <div className="space-y-4">
              {mockRecentActivity.map((activity) => (
                <div key={activity.id} className="flex items-start gap-3 p-3 rounded-lg hover:bg-gray-50 transition-colors">
                  <div className="mt-1">
                    {getActivityIcon(activity.type, activity.urgent)}
                  </div>
                  <div className="flex-1 text-right">
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-gray-500">{activity.time}</span>
                      <h4 className="font-medium text-gray-900 text-sm">{activity.title}</h4>
                    </div>
                    <p className="text-sm text-gray-600 mt-1">{activity.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Secondary Actions */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center items-center pt-4 border-t border-gray-200">
          <button 
            className="text-gray-600 hover:text-gray-900 hover:underline transition-colors"
            onClick={() => console.log('Navigate to project settings')}
          >
            הגדרות פרויקט
          </button>
          <span className="hidden sm:block text-gray-300">•</span>
          <button 
            className="text-gray-600 hover:text-gray-900 hover:underline transition-colors"
            onClick={() => console.log('Navigate to all projects')}
          >
            צפה בכל הפרויקטים
          </button>
        </div>
      </div>
    </div>
  );
};

export default ContractorHomePage;
