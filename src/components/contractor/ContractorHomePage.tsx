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
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50/30 text-foreground p-4 sm:p-6 md:p-8" dir="rtl">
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

      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header with Project Selection */}
        <div className="bg-white/80 backdrop-blur-sm rounded-2xl border border-white/50 shadow-xl p-6 md:p-8">
          <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
            <div className="text-right space-y-2">
              <h1 className="text-4xl font-bold text-slate-900 bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                ברוך הבא, {profile?.full_name || 'קבלן'}!
              </h1>
              <p className="text-slate-600 text-xl">
                נהל את כל הפרויקטים שלך בקלות ויעילות
              </p>
            </div>
            <div className="w-full lg:w-auto min-w-[350px]">
              <label className="block text-lg font-semibold text-slate-800 mb-3 text-right">
                🏢 בחר פרויקט לניהול
              </label>
              <Select value={selectedProjectId} onValueChange={setSelectedProjectId}>
                <SelectTrigger className="h-14 bg-white/90 border-2 border-blue-200 hover:border-blue-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-100 transition-all text-right shadow-lg rounded-xl">
                  <div className="flex items-center justify-end gap-4 w-full">
                    <SelectValue placeholder="בחר פרויקט..." className="text-right flex-1 text-lg font-medium" />
                    <div className="p-2 bg-blue-100 rounded-lg">
                      <Building2 className="h-6 w-6 text-blue-600" />
                    </div>
                  </div>
                </SelectTrigger>
                <SelectContent className="bg-white border-2 border-blue-100 shadow-2xl rounded-xl">
                  {mockProjects.map((project) => (
                    <SelectItem key={project.id} value={project.id} className="hover:bg-blue-50 p-4 rounded-lg m-1">
                      <div className="text-right space-y-2">
                        <div className="font-bold text-slate-900 text-lg">{project.name}</div>
                        <div className="text-sm text-slate-600">{project.address}</div>
                        <div className="flex gap-2 text-xs justify-end">
                          <span className="px-2 py-1 bg-blue-100 text-blue-700 rounded-full">{project.tenantCount} דיירים</span>
                          <span className="px-2 py-1 bg-orange-100 text-orange-700 rounded-full">{project.pendingRequests} פתוחות</span>
                        </div>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>

        {/* Project Overview Dashboard */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Project Info */}
          <div className="lg:col-span-2">
            <Card className="bg-gradient-to-br from-white to-blue-50/50 border-2 border-blue-100 shadow-2xl rounded-2xl overflow-hidden">
              <CardHeader className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white p-8">
                <div className="flex items-center justify-between">
                  <div className="p-3 bg-white/20 rounded-xl backdrop-blur-sm">
                    <Building2 className="h-8 w-8 text-white" />
                  </div>
                  <div className="text-right flex-1 mr-4">
                    <CardTitle className="text-3xl font-bold text-white mb-2">
                      {selectedProject.name}
                    </CardTitle>
                    <p className="text-blue-100 text-lg">{selectedProject.address}</p>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="p-8">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="bg-gradient-to-br from-blue-50 to-blue-100 p-6 rounded-2xl text-center hover:scale-105 transition-transform">
                    <div className="flex items-center justify-center mb-4">
                      <div className="p-3 bg-blue-600 rounded-xl">
                        <Users className="h-8 w-8 text-white" />
                      </div>
                    </div>
                    <div className="text-4xl font-bold text-blue-900 mb-2">{selectedProject.tenantCount}</div>
                    <p className="text-blue-700 font-semibold">דיירים פעילים</p>
                  </div>

                  <div className="bg-gradient-to-br from-orange-50 to-orange-100 p-6 rounded-2xl text-center hover:scale-105 transition-transform">
                    <div className="flex items-center justify-center mb-4">
                      <div className="p-3 bg-orange-600 rounded-xl">
                        <Wrench className="h-8 w-8 text-white" />
                      </div>
                    </div>
                    <div className="text-4xl font-bold text-orange-900 mb-2">{selectedProject.pendingRequests}</div>
                    <p className="text-orange-700 font-semibold">קריאות פתוחות</p>
                  </div>

                  <div className="bg-gradient-to-br from-red-50 to-red-100 p-6 rounded-2xl text-center hover:scale-105 transition-transform">
                    <div className="flex items-center justify-center mb-4">
                      <div className="p-3 bg-red-600 rounded-xl">
                        <AlertTriangle className="h-8 w-8 text-white" />
                      </div>
                    </div>
                    <div className="text-4xl font-bold text-red-900 mb-2">{selectedProject.urgentRequests}</div>
                    <p className="text-red-700 font-semibold">קריאות דחופות</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Quick Actions */}
          <div className="space-y-6">
            <Card className="bg-gradient-to-br from-green-50 to-emerald-50 border-2 border-green-200 shadow-xl rounded-2xl hover:shadow-2xl transition-all">
              <CardHeader className="text-center p-6">
                <div className="flex items-center justify-center mb-4">
                  <div className="p-4 bg-green-600 rounded-2xl">
                    <Bell className="h-10 w-10 text-white" />
                  </div>
                </div>
                <CardTitle className="text-2xl font-bold text-green-900 text-center">
                  הודעות לדיירים
                </CardTitle>
              </CardHeader>
              <CardContent className="text-center p-6">
                <div className="text-5xl font-bold text-green-900 mb-4">12</div>
                <p className="text-green-700 text-lg font-semibold mb-6">הודעות נשלחו החודש</p>
                <Button className="w-full bg-green-600 hover:bg-green-700 text-white text-lg py-6 rounded-xl font-bold shadow-lg">
                  שלח הודעה חדשה
                  <Bell className="mr-3 h-6 w-6" />
                </Button>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-purple-50 to-indigo-50 border-2 border-purple-200 shadow-xl rounded-2xl hover:shadow-2xl transition-all">
              <CardHeader className="text-center p-6">
                <div className="flex items-center justify-center mb-4">
                  <div className="p-4 bg-purple-600 rounded-2xl">
                    <Users className="h-10 w-10 text-white" />
                  </div>
                </div>
                <CardTitle className="text-2xl font-bold text-purple-900 text-center">
                  ניהול דיירים
                </CardTitle>
              </CardHeader>
              <CardContent className="text-center p-6">
                <p className="text-purple-700 text-lg font-semibold mb-6">נהל את כל הדיירים בפרויקט</p>
                <Button variant="outline" className="w-full border-2 border-purple-600 text-purple-700 hover:bg-purple-600 hover:text-white text-lg py-6 rounded-xl font-bold">
                  צפה בדיירים
                  <Users className="mr-3 h-6 w-6" />
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Service Requests Action Center */}
        <Card className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-2xl rounded-2xl overflow-hidden">
          <CardHeader className="p-8">
            <div className="flex items-center justify-between">
              <div className="p-4 bg-white/20 rounded-2xl backdrop-blur-sm">
                <Wrench className="h-12 w-12 text-white" />
              </div>
              <div className="text-right flex-1 mr-6">
                <CardTitle className="text-3xl font-bold text-white mb-2 flex items-center justify-end gap-4">
                  מרכז ניהול קריאות שירות
                  {selectedProject.urgentRequests > 0 && (
                    <Badge variant="destructive" className="text-lg px-4 py-2 bg-red-500 text-white font-bold">
                      {selectedProject.urgentRequests} דחופות!
                    </Badge>
                  )}
                </CardTitle>
                <p className="text-blue-100 text-xl">טפל בכל הקריאות במקום אחד</p>
              </div>
            </div>
          </CardHeader>
          <CardContent className="p-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="bg-white/10 backdrop-blur-sm p-6 rounded-2xl text-center">
                <div className="text-6xl font-bold text-white mb-4">{selectedProject.pendingRequests}</div>
                <p className="text-blue-100 text-xl font-semibold mb-4">קריאות ממתינות לטיפול</p>
                <div className="flex gap-3 text-lg justify-center">
                  <span className="px-4 py-2 bg-yellow-500/80 text-white rounded-full font-semibold">
                    {selectedProject.pendingRequests - selectedProject.urgentRequests} רגילות
                  </span>
                  <span className="px-4 py-2 bg-red-500/80 text-white rounded-full font-semibold">
                    {selectedProject.urgentRequests} דחופות
                  </span>
                </div>
              </div>
              <div className="space-y-4">
                <Button className="w-full bg-white text-blue-600 hover:bg-blue-50 text-xl py-6 rounded-xl font-bold shadow-lg">
                  צפה בכל הקריאות
                  <Wrench className="mr-3 h-7 w-7" />
                </Button>
                <Button variant="outline" className="w-full border-2 border-white text-white hover:bg-white hover:text-blue-600 text-xl py-6 rounded-xl font-bold">
                  צור קריאה חדשה
                  <PlusCircle className="mr-3 h-7 w-7" />
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Quick Stats Overview */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className="bg-gradient-to-br from-emerald-50 to-green-100 border-2 border-emerald-200 shadow-xl rounded-2xl hover:scale-105 transition-transform">
            <CardContent className="text-center p-8">
              <div className="flex items-center justify-center mb-6">
                <div className="p-4 bg-emerald-600 rounded-2xl">
                  <Bell className="h-12 w-12 text-white" />
                </div>
              </div>
              <div className="text-5xl font-bold text-emerald-900 mb-4">8</div>
              <p className="text-emerald-700 text-xl font-semibold">הודעות השבוע</p>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-amber-50 to-yellow-100 border-2 border-amber-200 shadow-xl rounded-2xl hover:scale-105 transition-transform">
            <CardContent className="text-center p-8">
              <div className="flex items-center justify-center mb-6">
                <div className="p-4 bg-amber-600 rounded-2xl">
                  <Users className="h-12 w-12 text-white" />
                </div>
              </div>
              <div className="text-5xl font-bold text-amber-900 mb-4">95%</div>
              <p className="text-amber-700 text-xl font-semibold">שביעות רצון</p>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-violet-50 to-purple-100 border-2 border-violet-200 shadow-xl rounded-2xl hover:scale-105 transition-transform">
            <CardContent className="text-center p-8">
              <div className="flex items-center justify-center mb-6">
                <div className="p-4 bg-violet-600 rounded-2xl">
                  <AlertTriangle className="h-12 w-12 text-white" />
                </div>
              </div>
              <div className="text-5xl font-bold text-violet-900 mb-4">24ש</div>
              <p className="text-violet-700 text-xl font-semibold">זמן תגובה ממוצע</p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default ContractorHomePage;
