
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
    <div className="min-h-screen bg-gray-50 p-6" dir="rtl">
      <div className="max-w-6xl mx-auto space-y-6">
        
        {/* Welcome Header */}
        <div className="mb-8">
          <h1 className="text-2xl font-semibold text-gray-900 mb-1">
            ברוך הבא, {profile?.full_name || 'קבלן'}
          </h1>
          <p className="text-gray-600">
            ממשק ניהול פרויקטים ודיירים
          </p>
        </div>

        {/* Project Selector and Info Row */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          {/* Project Selector */}
          <Card className="lg:col-span-2 bg-white border border-gray-200">
            <CardHeader className="pb-3">
              <CardTitle className="text-base font-medium text-gray-900 text-right flex items-center gap-2">
                <Building2 className="h-4 w-4 text-gray-600" />
                בחר פרויקט לעבודה
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Select value={selectedProjectId} onValueChange={setSelectedProjectId}>
                <SelectTrigger className="h-10 bg-white border-gray-200 text-right">
                  <SelectValue placeholder="בחר פרויקט..." />
                </SelectTrigger>
                <SelectContent className="bg-white border-gray-200">
                  {mockProjects.map((project) => (
                    <SelectItem key={project.id} value={project.id}>
                      <div className="text-right">
                        <div className="font-medium text-gray-900">{project.name}</div>
                        <div className="text-xs text-gray-500">{project.address}</div>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </CardContent>
          </Card>

          {/* Project Info */}
          <Card className="bg-white border border-gray-200">
            <CardContent className="p-4">
              <div className="text-right">
                <h3 className="font-medium text-gray-900 mb-1">{selectedProject.name}</h3>
                <p className="text-xs text-gray-500 mb-3">{selectedProject.address}</p>
                <div className="flex items-center justify-end gap-1">
                  <span className="bg-blue-50 text-blue-700 px-2 py-1 rounded text-xs font-medium">
                    {selectedProject.tenantCount} דיירים
                  </span>
                  <Users className="h-3 w-3 text-gray-400" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Primary Actions */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
          <Button 
            size="lg" 
            className="h-14 bg-gray-900 hover:bg-gray-800 text-white border-0 text-base font-medium justify-between"
          >
            <div className="flex items-center gap-2">
              <Wrench className="h-5 w-5" />
              <span>קריאות שירות</span>
            </div>
            {selectedProject.pendingRequests > 0 && (
              <Badge variant="secondary" className="bg-white text-gray-900 text-xs">
                {selectedProject.pendingRequests}
              </Badge>
            )}
          </Button>

          <Button 
            size="lg" 
            variant="outline"
            className="h-14 border border-gray-300 hover:bg-gray-50 text-gray-700 text-base font-medium justify-between"
          >
            <div className="flex items-center gap-2">
              <Megaphone className="h-5 w-5" />
              <span>שליחת הודעה</span>
            </div>
          </Button>
        </div>

        {/* Metrics Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <Card className="bg-white border border-red-200 hover:shadow-sm transition-shadow cursor-pointer">
            <CardContent className="p-4">
              <div className="text-center">
                <AlertTriangle className="h-5 w-5 text-red-500 mx-auto mb-2" />
                <div className="text-xl font-semibold text-gray-900">{selectedProject.urgentRequests}</div>
                <p className="text-xs text-gray-600">דחופות</p>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-white border border-orange-200 hover:shadow-sm transition-shadow cursor-pointer">
            <CardContent className="p-4">
              <div className="text-center">
                <Clock className="h-5 w-5 text-orange-500 mx-auto mb-2" />
                <div className="text-xl font-semibold text-gray-900">{selectedProject.pendingRequests - selectedProject.urgentRequests}</div>
                <p className="text-xs text-gray-600">ממתינות</p>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-white border border-blue-200 hover:shadow-sm transition-shadow">
            <CardContent className="p-4">
              <div className="text-center">
                <Users className="h-5 w-5 text-blue-500 mx-auto mb-2" />
                <div className="text-xl font-semibold text-gray-900">{selectedProject.tenantCount}</div>
                <p className="text-xs text-gray-600">דיירים</p>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-white border border-green-200 hover:shadow-sm transition-shadow">
            <CardContent className="p-4">
              <div className="text-center">
                <div className="w-5 h-5 bg-green-500 rounded-full mx-auto mb-2"></div>
                <div className="text-xl font-semibold text-gray-900">95%</div>
                <p className="text-xs text-gray-600">שביעות רצון</p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Secondary Actions */}
        <div className="flex flex-col sm:flex-row gap-3 justify-center pt-4 border-t border-gray-200">
          <Button variant="ghost" className="text-gray-600 hover:text-gray-900 hover:bg-gray-100 h-9">
            <Settings className="h-4 w-4 ml-2" />
            הגדרות פרויקט
          </Button>
          <Button variant="ghost" className="text-gray-600 hover:text-gray-900 hover:bg-gray-100 h-9">
            <FileText className="h-4 w-4 ml-2" />
            צפה בכל הפרויקטים
          </Button>
        </div>

      </div>
    </div>
  );
};

export default ContractorHomePage;
