import { useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import {
  Building2,
  Wrench,
  Bell,
  AlertTriangle,
  Clock,
  ArrowLeft
} from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

// Mock data for projects
const mockProjects = [
  {
    id: '1',
    name: 'מתחם הבורסה',
    address: 'רחוב אחד העם 9, תל אביב',
    tenantCount: 42,
    pendingRequests: 12,
    urgentRequests: 4
  },
  {
    id: '2',
    name: 'רחוב הרצל 15',
    address: 'רחוב הרצל 15, תל אביב',
    tenantCount: 24,
    pendingRequests: 8,
    urgentRequests: 2
  },
  {
    id: '3',
    name: 'שכונת נווה צדק',
    address: 'רחוב שבזי 12, תל אביב',
    tenantCount: 18,
    pendingRequests: 3,
    urgentRequests: 1
  }
];

// Mock recent activity data
const mockRecentActivity = [
  {
    id: '1',
    type: 'service_request',
    title: 'קריאת שירות חדשה מדייר 12 – בעיית צבע',
    time: 'לפני 10 דקות',
    urgent: true
  },
  {
    id: '2',
    type: 'announcement',
    title: 'הודעה נשלחה לכל הדיירים על עבודות תחזוקה',
    time: 'לפני שעה',
  },
  {
    id: '3',
    type: 'service_request',
    title: 'קריאת שירות הושלמה – תיקון חשמל דירה 8',
    time: 'לפני 2 שעות',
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
        return <Bell className="h-4 w-4 text-green-500" />;
      default:
        return <Clock className="h-4 w-4 text-gray-500" />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-4" dir="rtl">
      <div className="max-w-4xl mx-auto space-y-6">

        {/* 1. Project Selector Bar */}
        <div className="bg-white rounded-lg p-6 shadow-sm">
          <label className="block text-lg font-semibold text-gray-900 mb-3 text-right">
            בחר פרויקט לעבודה
          </label>          <Select value={selectedProjectId} onValueChange={setSelectedProjectId}>
            <SelectTrigger className="w-full h-12 border-gray-300 focus:border-blue-500 focus:ring-blue-500">
              <Building2 className="h-5 w-5 text-gray-500 mr-2" />
              <SelectValue placeholder="בחר פרויקט..." />
            </SelectTrigger>
            <SelectContent>
              {mockProjects.map((project) => (
                <SelectItem key={project.id} value={project.id}>
                  {project.name} – {project.address} – {project.tenantCount} דיירים
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* 2. Current Project Card */}
        <Card className="bg-gradient-to-r from-blue-50 to-blue-100 border-blue-200 shadow-md">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <button
                className="text-blue-600 hover:text-blue-800 hover:underline font-medium transition-colors"
                onClick={() => console.log('Navigate to tenants')}
              >
                {selectedProject.tenantCount} דיירים פעילים
              </button>
              <div className="text-right">
                <h2 className="text-xl font-bold text-gray-900 mb-1">{selectedProject.name}</h2>
                <p className="text-gray-600 text-base">{selectedProject.address}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* 3. Primary Actions Row */}
        <div className="flex flex-col sm:flex-row gap-4">
          <Button
            size="lg"
            className="flex-1 h-16 text-lg font-semibold bg-blue-600 hover:bg-blue-700 relative"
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
            className="flex-1 h-16 text-lg font-semibold border-blue-200 text-blue-700 hover:bg-blue-50"
            onClick={() => console.log('Send announcement')}
          >
            <div className="flex items-center gap-3">
              <Bell className="h-6 w-6" />
              <span>שליחת הודעה לדיירים</span>
            </div>
          </Button>
        </div>

        {/* 4. Key Metrics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Card
            className="cursor-pointer hover:shadow-lg transition-all duration-200 border-red-200 bg-red-50 hover:bg-red-100"
            onClick={() => console.log('Navigate to urgent requests')}
          >
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div className="text-right">
                  <p className="text-base font-medium text-red-700 mb-1">קריאות דחופות</p>
                  <p className="text-3xl font-bold text-red-900">{selectedProject.urgentRequests}</p>
                </div>
                <div className="h-12 w-12 bg-red-100 rounded-lg flex items-center justify-center">
                  <AlertTriangle className="h-6 w-6 text-red-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card
            className="cursor-pointer hover:shadow-lg transition-all duration-200 border-orange-200 bg-orange-50 hover:bg-orange-100"
            onClick={() => console.log('Navigate to pending requests')}
          >
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div className="text-right">
                  <p className="text-base font-medium text-orange-700 mb-1">קריאות ממתינות</p>
                  <p className="text-3xl font-bold text-orange-900">{selectedProject.pendingRequests}</p>
                </div>
                <div className="h-12 w-12 bg-orange-100 rounded-lg flex items-center justify-center">
                  <Clock className="h-6 w-6 text-orange-600" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* 5. Recent Activity Section */}
        <Card className="w-full text-right">
          <CardHeader>
            <CardTitle>פעילות אחרונה</CardTitle>
            <CardDescription>
              צפה בפעילויות האחרונות בפרויקטים שלך
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-8">
            <div className="flex items-center gap-4">
              <Avatar className="hidden h-9 w-9 sm:flex">
                <AvatarImage src="/avatars/01.png" alt="Avatar" />
                <AvatarFallback>אמ</AvatarFallback>
              </Avatar>
              <div className="grid gap-1">
                <p className="text-sm font-medium leading-none">
                  אוליביה מרטין
                </p>
                <p className="text-sm text-muted-foreground">
                  פתחה קריאת שירות חדשה: "נזילה במטבח"
                </p>
              </div>
              <div className="ml-auto font-medium text-sm text-muted-foreground">לפני 5 דקות</div>
            </div>
            <div className="flex items-center gap-4">
              <Avatar className="hidden h-9 w-9 sm:flex">
                <AvatarImage src="/avatars/02.png" alt="Avatar" />
                <AvatarFallback>גל</AvatarFallback>
              </Avatar>
              <div className="grid gap-1">
                <p className="text-sm font-medium leading-none">
                  ג'קסון לי
                </p>
                <p className="text-sm text-muted-foreground">
                  עדכן סטטוס קריאה ל"בטיפול"
                </p>
              </div>
              <div className="ml-auto font-medium text-sm text-muted-foreground">לפני שעה</div>
            </div>
            <div className="flex items-center gap-4">
              <Avatar className="hidden h-9 w-9 sm:flex">
                <AvatarImage src="/avatars/03.png" alt="Avatar" />
                <AvatarFallback>אנ</AvatarFallback>
              </Avatar>
              <div className="grid gap-1">
                <p className="text-sm font-medium leading-none">
                  איזבלה נגוין
                </p>
                <p className="text-sm text-muted-foreground">
                  העלתה מסמך חדש: "חוזה שכירות"
                </p>
              </div>
              <div className="ml-auto font-medium text-sm text-muted-foreground">לפני 3 שעות</div>
            </div>
            <div className="flex items-center gap-4">
              <Avatar className="hidden h-9 w-9 sm:flex">
                <AvatarImage src="/avatars/04.png" alt="Avatar" />
                <AvatarFallback>וק</AvatarFallback>
              </Avatar>
              <div className="grid gap-1">
                <p className="text-sm font-medium leading-none">
                  וויליאם קים
                </p>
                <p className="text-sm text-muted-foreground">
                  סגר קריאת שירות: "בעיית חשמל"
                </p>
              </div>
              <div className="ml-auto font-medium text-sm text-muted-foreground">לפני 5 שעות</div>
            </div>
            <div className="flex items-center gap-4">
              <Avatar className="hidden h-9 w-9 sm:flex">
                <AvatarImage src="/avatars/05.png" alt="Avatar" />
                <AvatarFallback>סד</AvatarFallback>
              </Avatar>
              <div className="grid gap-1">
                <p className="text-sm font-medium leading-none">
                  סופיה דייוויס
                </p>
                <p className="text-sm text-muted-foreground">
                  שלחה הודעה חדשה
                </p>
              </div>
              <div className="ml-auto font-medium text-sm text-muted-foreground">אתמול</div>
            </div>
          </CardContent>
        </Card>

        {/* 6. Secondary Links Section */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center items-center pt-4 border-t border-gray-200">
          <button
            className="text-gray-600 hover:text-gray-900 hover:underline transition-colors font-medium"
            onClick={() => console.log('Navigate to project settings')}
          >
            הגדרות פרויקט
          </button>
          <span className="hidden sm:block text-gray-300">•</span>
          <button
            className="text-gray-600 hover:text-gray-900 hover:underline transition-colors font-medium"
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
