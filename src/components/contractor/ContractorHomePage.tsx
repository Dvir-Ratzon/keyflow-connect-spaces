import { useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import {
  Building2,
  Wrench,
  Bell,
  AlertTriangle,
  ArrowLeft,
  Users,
  PlusCircle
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

const ContractorHomePage = () => {
  const { profile } = useAuth();
  const [selectedProjectId, setSelectedProjectId] = useState(mockProjects[0].id);
  const selectedProject = mockProjects.find(p => p.id === selectedProjectId) || mockProjects[0];
  return (
    <div className="min-h-screen bg-gray-50 text-foreground p-4 sm:p-6" dir="rtl">
      <style>{`
        html, body {
          scrollbar-width: none !important;
          -ms-overflow-style: none !important;
        }
        html::-webkit-scrollbar, 
        body::-webkit-scrollbar {
          display: none !important;
        }
        * {
          scrollbar-width: none !important;
          -ms-overflow-style: none !important;
        }
        *::-webkit-scrollbar {
          display: none !important;
        }
      `}</style>

      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="bg-white rounded-lg border shadow-sm p-6">
          <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
            <div className="text-right">
              <h1 className="text-2xl font-semibold text-gray-900 mb-1">
                ברוך הבא, {profile?.full_name || 'קבלן'}
              </h1>
              <p className="text-gray-600">
                ניהול פרויקטים ודיירים
              </p>
            </div>
            <div className="w-full lg:w-auto min-w-[280px]">
              <Select value={selectedProjectId} onValueChange={setSelectedProjectId}>
                <SelectTrigger className="h-10 bg-white border-gray-300 text-right">
                  <div className="flex items-center justify-end gap-2 w-full">
                    <SelectValue placeholder="בחר פרויקט..." />
                    <Building2 className="h-4 w-4 text-gray-500" />
                  </div>
                </SelectTrigger>
                <SelectContent className="bg-white border-gray-200">
                  {mockProjects.map((project) => (
                    <SelectItem key={project.id} value={project.id}>
                      <div className="text-right">
                        <div className="font-medium text-gray-900">{project.name}</div>
                        <div className="text-sm text-gray-500">{project.address}</div>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>        {/* Main Dashboard */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">

          {/* Project Overview */}
          <div className="lg:col-span-3">
            <Card className="bg-white border shadow-sm">
              <CardHeader className="pb-4">
                <div className="flex items-center justify-between">
                  <Building2 className="h-5 w-5 text-gray-600" />
                  <div className="text-right">
                    <CardTitle className="text-lg font-semibold text-gray-900">
                      {selectedProject.name}
                    </CardTitle>
                    <p className="text-sm text-gray-600 mt-1">{selectedProject.address}</p>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-3 gap-4">
                  <div className="text-center p-4 bg-gray-50 rounded-lg">
                    <Users className="h-5 w-5 text-gray-600 mx-auto mb-2" />
                    <div className="text-2xl font-semibold text-gray-900">{selectedProject.tenantCount}</div>
                    <p className="text-sm text-gray-600">דיירים</p>
                  </div>
                  <div className="text-center p-4 bg-gray-50 rounded-lg">
                    <Wrench className="h-5 w-5 text-orange-600 mx-auto mb-2" />
                    <div className="text-2xl font-semibold text-gray-900">{selectedProject.pendingRequests}</div>
                    <p className="text-sm text-gray-600">קריאות פתוחות</p>
                  </div>
                  <div className="text-center p-4 bg-gray-50 rounded-lg">
                    <AlertTriangle className="h-5 w-5 text-red-600 mx-auto mb-2" />
                    <div className="text-2xl font-semibold text-gray-900">{selectedProject.urgentRequests}</div>
                    <p className="text-sm text-gray-600">קריאות דחופות</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Service Requests Management */}
            <Card className="bg-white border shadow-sm mt-6">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Button size="sm" variant="outline">
                      <PlusCircle className="h-4 w-4 ml-1" />
                      קריאה חדשה
                    </Button>
                    <Button size="sm">
                      <Wrench className="h-4 w-4 ml-1" />
                      צפה בכל הקריאות
                    </Button>
                  </div>
                  <div className="text-right">
                    <CardTitle className="text-lg font-semibold flex items-center gap-2">
                      ניהול קריאות שירות
                      {selectedProject.urgentRequests > 0 && (
                        <Badge variant="destructive" className="text-xs">
                          {selectedProject.urgentRequests} דחופות
                        </Badge>
                      )}
                    </CardTitle>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="flex items-center justify-between">
                  <div className="flex gap-4">
                    <span className="px-3 py-1 bg-yellow-100 text-yellow-800 rounded-full text-sm">
                      {selectedProject.pendingRequests - selectedProject.urgentRequests} רגילות
                    </span>
                    <span className="px-3 py-1 bg-red-100 text-red-800 rounded-full text-sm">
                      {selectedProject.urgentRequests} דחופות
                    </span>
                  </div>
                  <div className="text-right">
                    <div className="text-3xl font-bold text-gray-900">{selectedProject.pendingRequests}</div>
                    <p className="text-sm text-gray-600">סה"כ קריאות פתוחות</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>          {/* Quick Actions Sidebar */}
          <div className="space-y-6">
            {/* Messages */}
            <Card className="bg-white border shadow-sm">
              <CardHeader className="pb-3">
                <CardTitle className="text-base font-semibold text-gray-900 flex items-center justify-end gap-2">
                  הודעות לדיירים
                  <Bell className="h-4 w-4 text-gray-600" />
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-center mb-4">
                  <div className="text-2xl font-bold text-gray-900">12</div>
                  <p className="text-sm text-gray-600">הודעות השבוע</p>
                </div>
                <Button className="w-full" size="sm">
                  שלח הודעה
                  <Bell className="mr-2 h-4 w-4" />
                </Button>
              </CardContent>
            </Card>

            {/* Tenant Management */}
            <Card className="bg-white border shadow-sm">
              <CardHeader className="pb-3">
                <CardTitle className="text-base font-semibold text-gray-900 flex items-center justify-end gap-2">
                  ניהול דיירים
                  <Users className="h-4 w-4 text-gray-600" />
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-center mb-4">
                  <div className="text-2xl font-bold text-gray-900">{selectedProject.tenantCount}</div>
                  <p className="text-sm text-gray-600">דיירים רשומים</p>
                </div>
                <Button variant="outline" className="w-full" size="sm">
                  צפה בדיירים
                  <Users className="mr-2 h-4 w-4" />
                </Button>
              </CardContent>
            </Card>

            {/* Quick Stats */}
            <Card className="bg-white border shadow-sm">
              <CardHeader className="pb-3">
                <CardTitle className="text-base font-semibold text-gray-900">
                  סטטיסטיקות
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">זמן תגובה ממוצע</span>
                  <span className="font-semibold text-gray-900">24 שעות</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">שביעות רצון</span>
                  <span className="font-semibold text-gray-900">95%</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">קריאות השבוע</span>
                  <span className="font-semibold text-gray-900">8</span>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ContractorHomePage;
