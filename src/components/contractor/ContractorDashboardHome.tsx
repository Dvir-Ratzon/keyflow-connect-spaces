
import { useState } from 'react';
import { ChevronDown, AlertCircle, Clock, ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

// Mock data for projects
const mockProjects = [
  {
    id: '1',
    name: 'מגדלי הרצליה',
    address: 'רחוב הרצל 15, הרצליה',
    tenantCount: 24,
    pendingRequests: 8,
    urgentRequests: 2
  },
  {
    id: '2', 
    name: 'פרויקט נתניה רמת פולג',
    address: 'שדרות בן גוריון 45, נתניה',
    tenantCount: 18,
    pendingRequests: 3,
    urgentRequests: 1
  },
  {
    id: '3',
    name: 'דירות יוקרה תל אביב',
    address: 'רחוב דיזנגוף 120, תל אביב',
    tenantCount: 32,
    pendingRequests: 12,
    urgentRequests: 4
  }
];

// Mock recent activity data
const mockRecentActivity = [
  {
    id: '1',
    type: 'service_request',
    description: 'תיקון ברז במטבח - דירה 15',
    time: 'לפני 2 שעות',
    status: 'completed'
  },
  {
    id: '2',
    type: 'message',
    description: 'הודעה נשלחה לכל הדיירים בנושא תחזוקה',
    time: 'לפני 4 שעות',
    status: 'sent'
  },
  {
    id: '3',
    type: 'service_request',
    description: 'בעיה בחשמל - דירה 8',
    time: 'אתמול',
    status: 'pending'
  }
];

const ContractorDashboardHome = () => {
  const [selectedProject, setSelectedProject] = useState(mockProjects[0]);
  const [isProjectSelectorOpen, setIsProjectSelectorOpen] = useState(false);

  const handleProjectSelect = (project: typeof mockProjects[0]) => {
    setSelectedProject(project);
    setIsProjectSelectorOpen(false);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return 'text-green-600';
      case 'pending':
        return 'text-orange-600';
      case 'sent':
        return 'text-blue-600';
      default:
        return 'text-gray-600';
    }
  };

  return (
    <div className="min-h-screen bg-gray-50" dir="rtl">
      <div className="max-w-4xl mx-auto p-4 space-y-6">
        
        {/* 1. Project Selector */}
        <div className="relative">
          <button
            onClick={() => setIsProjectSelectorOpen(!isProjectSelectorOpen)}
            className="w-full bg-white border border-gray-200 rounded-lg p-4 flex items-center justify-between hover:border-gray-300 transition-colors"
          >
            <div className="text-right">
              <div className="font-bold text-lg text-gray-900">{selectedProject.name}</div>
              <div className="text-gray-600 text-sm">{selectedProject.address}</div>
              <div className="text-gray-500 text-xs mt-1">{selectedProject.tenantCount} דיירים</div>
            </div>
            <ChevronDown className={cn(
              "h-5 w-5 text-gray-400 transition-transform",
              isProjectSelectorOpen && "rotate-180"
            )} />
          </button>

          {/* Dropdown */}
          {isProjectSelectorOpen && (
            <div className="absolute top-full mt-1 w-full bg-white border border-gray-200 rounded-lg shadow-lg z-10">
              {mockProjects.map((project) => (
                <button
                  key={project.id}
                  onClick={() => handleProjectSelect(project)}
                  className={cn(
                    "w-full p-4 text-right hover:bg-gray-50 transition-colors border-b border-gray-100 last:border-b-0",
                    selectedProject.id === project.id && "bg-blue-50 border-blue-100"
                  )}
                >
                  <div className="font-medium text-gray-900">{project.name}</div>
                  <div className="text-gray-600 text-sm">{project.address}</div>
                  <div className="text-gray-500 text-xs mt-1">{project.tenantCount} דיירים</div>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* 2. Project Info Card */}
        <Card className="bg-blue-50 border-blue-100">
          <CardContent className="p-4">
            <div className="text-right">
              <h2 className="text-xl font-bold text-gray-900 mb-1">{selectedProject.name}</h2>
              <p className="text-gray-600 mb-2">{selectedProject.address}</p>
              <p className="text-gray-500 text-sm">סה"כ {selectedProject.tenantCount} יחידות דיור</p>
            </div>
          </CardContent>
        </Card>

        {/* 3. Primary Actions */}
        <div className="flex flex-col sm:flex-row gap-3">
          <Button 
            size="lg" 
            className="flex-1 sm:flex-[2] relative bg-blue-600 hover:bg-blue-700 text-white h-14"
          >
            <span className="text-lg font-medium">קריאות שירות</span>
            {selectedProject.pendingRequests > 0 && (
              <Badge className="absolute -top-2 -left-2 bg-red-500 text-white min-w-[20px] h-5 rounded-full text-xs">
                {selectedProject.pendingRequests}
              </Badge>
            )}
          </Button>
          
          <Button 
            variant="outline" 
            size="lg" 
            className="flex-1 border-2 border-blue-600 text-blue-600 hover:bg-blue-50 h-14"
          >
            <span className="text-lg font-medium">שלח עדכון</span>
          </Button>
        </div>

        {/* 4. Metrics Section */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Pending Requests Card */}
          <Card className="cursor-pointer hover:shadow-md transition-shadow border-orange-200 bg-orange-50">
            <CardContent className="p-6 text-center">
              <div className="flex items-center justify-center mb-3">
                <Clock className="h-8 w-8 text-orange-600" />
              </div>
              <div className="text-3xl font-bold text-orange-700 mb-2">
                {selectedProject.pendingRequests}
              </div>
              <div className="text-orange-600 font-medium">קריאות ממתינות</div>
            </CardContent>
          </Card>

          {/* Urgent Requests Card */}
          <Card className="cursor-pointer hover:shadow-md transition-shadow border-red-200 bg-red-50">
            <CardContent className="p-6 text-center">
              <div className="flex items-center justify-center mb-3">
                <AlertCircle className="h-8 w-8 text-red-600" />
              </div>
              <div className="text-3xl font-bold text-red-700 mb-2">
                {selectedProject.urgentRequests}
              </div>
              <div className="text-red-600 font-medium">קריאות דחופות</div>
            </CardContent>
          </Card>
        </div>

        {/* 5. Recent Activity Feed */}
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">פעילות אחרונה</h3>
            </div>
            
            <div className="space-y-3">
              {mockRecentActivity.slice(0, 2).map((activity) => (
                <div key={activity.id} className="flex items-start gap-3 p-3 bg-gray-50 rounded-lg">
                  <div className="flex-1 text-right">
                    <p className="text-gray-900 font-medium">{activity.description}</p>
                    <p className={cn("text-sm mt-1", getStatusColor(activity.status))}>
                      {activity.time}
                    </p>
                  </div>
                </div>
              ))}
            </div>
            
            <button className="w-full mt-4 text-blue-600 hover:text-blue-700 font-medium flex items-center justify-center gap-2">
              <span>צפה בכל הפעילות</span>
              <ArrowLeft className="h-4 w-4" />
            </button>
          </CardContent>
        </Card>

        {/* 6. Secondary Actions */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center text-center pb-8">
          <button className="text-gray-600 hover:text-gray-800 font-medium underline decoration-2 underline-offset-4">
            הגדרות פרויקט
          </button>
          <button className="text-gray-600 hover:text-gray-800 font-medium underline decoration-2 underline-offset-4">
            צפה בכל הפרויקטים
          </button>
        </div>

      </div>
    </div>
  );
};

export default ContractorDashboardHome;
