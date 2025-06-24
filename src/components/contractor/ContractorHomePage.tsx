
import { useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import {
  Building2,
  Wrench,
  Megaphone,
  AlertTriangle,
  Clock,
  Users,
  FileText,
  Settings
} from 'lucide-react';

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
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50 p-4 sm:p-6" dir="rtl">
      <div className="max-w-4xl mx-auto space-y-8">
        
        {/* Welcome Header */}
        <div className="text-center">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            ברוך הבא, {profile?.full_name || 'קבלן'}
          </h1>
          <p className="text-gray-600 text-lg">
            ממשק ניהול פרויקטים ודיירים
          </p>
        </div>

        {/* Project Selector */}
        <Card className="bg-white shadow-lg border-0">
          <CardHeader className="pb-4">
            <CardTitle className="text-lg font-semibold text-gray-900 text-right flex items-center gap-2">
              <Building2 className="h-5 w-5 text-blue-600" />
              בחר פרויקט לעבודה
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Select value={selectedProjectId} onValueChange={setSelectedProjectId}>
              <SelectTrigger className="h-12 bg-gray-50 border-gray-200 text-right">
                <SelectValue placeholder="בחר פרויקט..." />
              </SelectTrigger>
              <SelectContent className="bg-white border-gray-200">
                {mockProjects.map((project) => (
                  <SelectItem key={project.id} value={project.id}>
                    <div className="text-right">
                      <div className="font-semibold text-gray-900">{project.name}</div>
                      <div className="text-sm text-gray-500">{project.address} - {project.tenantCount} דיירים</div>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </CardContent>
        </Card>

        {/* Current Project Info */}
        <Card className="bg-gradient-to-l from-blue-500 to-blue-600 text-white shadow-lg border-0">
          <CardContent className="p-6">
            <div className="text-right">
              <h2 className="text-2xl font-bold mb-2">{selectedProject.name}</h2>
              <p className="text-blue-100 mb-4">{selectedProject.address}</p>
              <div className="flex items-center justify-end gap-2">
                <span className="bg-white/20 backdrop-blur-sm px-3 py-1 rounded-full text-sm">
                  {selectedProject.tenantCount} דיירים פעילים
                </span>
                <Users className="h-4 w-4" />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Primary Actions */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Button 
            size="lg" 
            className="h-20 bg-blue-600 hover:bg-blue-700 text-white shadow-lg border-0 text-lg font-semibold"
          >
            <div className="flex items-center gap-3">
              <div className="flex flex-col items-end">
                <span>קריאות שירות</span>
                {selectedProject.pendingRequests > 0 && (
                  <Badge variant="secondary" className="bg-white text-blue-600 text-xs">
                    {selectedProject.pendingRequests} פתוחות
                  </Badge>
                )}
              </div>
              <Wrench className="h-6 w-6" />
            </div>
          </Button>

          <Button 
            size="lg" 
            variant="outline"
            className="h-20 border-2 border-blue-200 hover:bg-blue-50 text-blue-700 shadow-lg text-lg font-semibold"
          >
            <div className="flex items-center gap-3">
              <span>שליחת הודעה לדיירים</span>
              <Megaphone className="h-6 w-6" />
            </div>
          </Button>
        </div>

        {/* Key Metrics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card className="bg-gradient-to-br from-red-500 to-red-600 text-white shadow-lg border-0 cursor-pointer hover:shadow-xl transition-all duration-200 hover:scale-105">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div className="text-right">
                  <h3 className="text-lg font-semibold mb-2">קריאות דחופות</h3>
                  <div className="text-3xl font-bold">{selectedProject.urgentRequests}</div>
                  <p className="text-red-100 text-sm mt-1">דורשות טיפול מיידי</p>
                </div>
                <AlertTriangle className="h-8 w-8 text-red-200" />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-orange-500 to-orange-600 text-white shadow-lg border-0 cursor-pointer hover:shadow-xl transition-all duration-200 hover:scale-105">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div className="text-right">
                  <h3 className="text-lg font-semibold mb-2">קריאות ממתינות</h3>
                  <div className="text-3xl font-bold">{selectedProject.pendingRequests - selectedProject.urgentRequests}</div>
                  <p className="text-orange-100 text-sm mt-1">ממتינות לטיפול</p>
                </div>
                <Clock className="h-8 w-8 text-orange-200" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Quick Stats Overview */}
        <Card className="bg-white shadow-lg border-0">
          <CardContent className="p-6">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
              <div>
                <div className="text-2xl font-bold text-gray-900">{selectedProject.tenantCount}</div>
                <p className="text-gray-600 text-sm">סה"כ דיירים</p>
              </div>
              <div>
                <div className="text-2xl font-bold text-blue-600">{selectedProject.pendingRequests}</div>
                <p className="text-gray-600 text-sm">קריאות פעילות</p>
              </div>
              <div>
                <div className="text-2xl font-bold text-green-600">95%</div>
                <p className="text-gray-600 text-sm">שביעות רצון</p>
              </div>
              <div>
                <div className="text-2xl font-bold text-purple-600">24</div>
                <p className="text-gray-600 text-sm">שעות תגובה ממוצע</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Secondary Actions */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Button variant="ghost" className="text-gray-600 hover:text-gray-900">
            <Settings className="h-4 w-4 ml-2" />
            הגדרות פרויקט
          </Button>
          <Button variant="ghost" className="text-gray-600 hover:text-gray-900">
            <FileText className="h-4 w-4 ml-2" />
            צפה בכל הפרויקטים
          </Button>
        </div>

      </div>
    </div>
  );
};

export default ContractorHomePage;
