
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
  ChevronDown,
  Clock,
  AlertTriangle,
  ArrowLeft,
  Megaphone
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
    title: 'קריאת שירות חדשה התקבלה מדייר 12 – בעיית צבע',
    time: 'לפני 10 דקות',
    urgent: true
  },
  {
    id: '2',
    type: 'announcement',
    title: 'הודעה נשלחה לכל הדיירים על עבודות תחזוקה',
    time: 'לפני שעה',
    urgent: false
  },
  {
    id: '3',
    type: 'service_request',
    title: 'קריאת שירות הושלמה – תיקון חשמל דירה 8',
    time: 'לפני 2 שעות',
    urgent: false
  }
];

const ContractorHomePage = () => {
  const { profile } = useAuth();
  const [selectedProjectId, setSelectedProjectId] = useState(mockProjects[0].id);
  
  const selectedProject = mockProjects.find(p => p.id === selectedProjectId) || mockProjects[0];

  const getActivityIcon = (type: string) => {
    switch (type) {
      case 'service_request':
        return <Wrench className="h-4 w-4 text-blue-500" />;
      case 'announcement':
        return <Megaphone className="h-4 w-4 text-green-500" />;
      default:
        return <Clock className="h-4 w-4 text-gray-500" />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50" dir="rtl">
      <div className="max-w-4xl mx-auto p-4 md:p-6 space-y-6">
        
        {/* Project Selector */}
        <div className="bg-white rounded-lg p-6 shadow-sm border">
          <label className="block text-lg font-semibold text-gray-900 mb-3 text-right">
            בחר פרויקט לעבודה
          </label>
          
          <Select value={selectedProjectId} onValueChange={setSelectedProjectId}>
            <SelectTrigger className="w-full text-right border-gray-300 focus:border-blue-500 focus:ring-blue-500">
              <div className="flex items-center gap-2">
                <Building2 className="h-4 w-4 text-gray-500" />
                <SelectValue />
              </div>
            </SelectTrigger>
            <SelectContent>
              {mockProjects.map((project) => (
                <SelectItem key={project.id} value={project.id}>
                  <div className="text-right">
                    <div className="font-medium text-base">{project.name}</div>
                    <div className="text-sm text-gray-500">{project.address} • {project.tenantCount} דיירים</div>
                  </div>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Project Information Card */}
        <Card className="bg-gradient-to-r from-blue-50 to-blue-100 border-blue-200 shadow-md">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <button 
                className="text-sm text-blue-600 hover:text-blue-800 hover:underline font-medium"
                onClick={() => console.log('Navigate to tenants')}
              >
                {selectedProject.tenantCount} דיירים פעילים
              </button>
              <div className="text-right">
                <h3 className="text-xl font-bold text-gray-900 mb-1">{selectedProject.name}</h3>
                <p className="text-gray-600 text-base">{selectedProject.address}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Primary Actions */}
        <div className="flex flex-col sm:flex-row gap-4">
          <Button 
            size="lg" 
            className="flex-[7] h-16 text-lg font-semibold bg-blue-600 hover:bg-blue-700 relative group"
            onClick={() => console.log('Navigate to service requests')}
          >
            <div className="flex items-center gap-3">
              <Wrench className="h-6 w-6" />
              <span>קריאות שירות</span>
            </div>
            {selectedProject.pendingRequests > 0 && (
              <Badge className="absolute -top-2 -left-2 bg-red-500 text-white min-w-[28px] h-7 rounded-full flex items-center justify-center text-sm font-bold">
                {selectedProject.pendingRequests}
              </Badge>
            )}
          </Button>
          
          <Button 
            variant="outline" 
            size="lg" 
            className="flex-[3] h-16 text-lg font-semibold border-blue-200 text-blue-700 hover:bg-blue-50"
            onClick={() => console.log('Send announcement')}
          >
            <div className="flex items-center gap-3">
              <Megaphone className="h-6 w-6" />
              <span className="hidden sm:inline">שליחת הודעה</span>
              <span className="sm:hidden">הודעה</span>
            </div>
          </Button>
        </div>

        {/* Metrics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card 
            className="cursor-pointer hover:shadow-lg transition-all duration-200 border-orange-200 bg-orange-50 hover:bg-orange-100 group"
            onClick={() => console.log('Navigate to pending requests')}
            title="לחץ לצפייה בקריאות"
          >
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div className="text-right">
                  <p className="text-base font-medium text-orange-700 mb-1">קריאות ממתינות</p>
                  <p className="text-3xl font-bold text-orange-900">{selectedProject.pendingRequests}</p>
                  <p className="text-xs text-orange-600 mt-1">לחץ לצפייה בקריאות</p>
                </div>
                <div className="h-14 w-14 bg-orange-100 rounded-lg flex items-center justify-center group-hover:bg-orange-200 transition-colors">
                  <Clock className="h-6 w-6 text-orange-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card 
            className="cursor-pointer hover:shadow-lg transition-all duration-200 border-red-200 bg-red-50 hover:bg-red-100 group"
            onClick={() => console.log('Navigate to urgent requests')}
            title="לחץ לצפייה בקריאות"
          >
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div className="text-right">
                  <p className="text-base font-medium text-red-700 mb-1">קריאות דחופות</p>
                  <p className="text-3xl font-bold text-red-900">{selectedProject.urgentRequests}</p>
                  <p className="text-xs text-red-600 mt-1">לחץ לצפייה בקריאות</p>
                </div>
                <div className="h-14 w-14 bg-red-100 rounded-lg flex items-center justify-center group-hover:bg-red-200 transition-colors">
                  <AlertTriangle className="h-6 w-6 text-red-600" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Recent Activity */}
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-6">
              <button 
                className="text-base text-blue-600 hover:text-blue-800 hover:underline font-medium flex items-center gap-2 transition-colors"
                onClick={() => console.log('Navigate to all activities')}
              >
                <ArrowLeft className="h-4 w-4" />
                צפה בכל הפעילויות
              </button>
              <h3 className="text-lg font-semibold text-gray-900">פעילות אחרונה</h3>
            </div>
            
            <div className="space-y-3">
              {mockRecentActivity.slice(0, 3).map((activity) => (
                <div key={activity.id} className="flex items-start gap-3 p-4 rounded-lg bg-gray-50 hover:bg-gray-100 transition-colors">
                  <div className="mt-1">
                    {getActivityIcon(activity.type)}
                  </div>
                  <div className="flex-1 text-right">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm text-gray-500 font-medium">{activity.time}</span>
                      {activity.urgent && (
                        <Badge className="bg-red-100 text-red-700 text-xs">
                          דחוף
                        </Badge>
                      )}
                    </div>
                    <p className="text-base text-gray-800 leading-relaxed">{activity.title}</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Secondary Actions */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center items-center pt-6 border-t border-gray-200">
          <button 
            className="text-base text-gray-600 hover:text-gray-900 hover:underline transition-colors font-medium"
            onClick={() => console.log('Navigate to project settings')}
          >
            הגדרות פרויקט
          </button>
          <span className="hidden sm:block text-gray-300 text-lg">•</span>
          <button 
            className="text-base text-gray-600 hover:text-gray-900 hover:underline transition-colors font-medium"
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
