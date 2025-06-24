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
  ArrowRight,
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
    <div className="min-h-screen bg-slate-50/50 text-foreground p-4 sm:p-6 md:p-8" dir="rtl">
      <div className="max-w-7xl mx-auto space-y-6">

        {/* 1. Page Header */}
        <header className="bg-white rounded-xl border shadow-sm p-6">
          <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
            <div className="text-right space-y-1">
              <h1 className="text-3xl font-bold text-slate-900">
                ברוך הבא, {profile?.full_name || 'קבלן'}!
              </h1>
              <p className="text-slate-600 text-lg">
                כאן תוכל לנהל את כל הפרויקטים שלך במקום אחד
              </p>
            </div>
            <div className="w-full lg:w-auto min-w-[320px]">
              <label className="block text-sm font-medium text-slate-700 mb-2 text-right">
                פרויקט פעיל
              </label>
              <Select value={selectedProjectId} onValueChange={setSelectedProjectId}>
                <SelectTrigger className="h-12 bg-white border-slate-300 hover:border-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all">
                  <div className="flex items-center gap-3">
                    <Building2 className="h-5 w-5 text-slate-500" />
                    <SelectValue placeholder="בחר פרויקט..." />
                  </div>
                </SelectTrigger>
                <SelectContent className="bg-white border-slate-200 shadow-lg">
                  {mockProjects.map((project) => (
                    <SelectItem key={project.id} value={project.id} className="hover:bg-slate-50">
                      <div className="text-right space-y-1">
                        <div className="font-semibold text-slate-900">{project.name}</div>
                        <div className="text-sm text-slate-500">{project.address}</div>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </header>        {/* 2. Main Dashboard Grid */}
        <div className="grid grid-cols-1 xl:grid-cols-4 gap-6">

          {/* Left Column - Main Content */}
          <div className="xl:col-span-3 space-y-6">

            {/* Project Overview Card */}
            <Card className="bg-gradient-to-l from-blue-50 to-indigo-50 border-blue-200 shadow-sm hover:shadow-md transition-shadow">
              <CardHeader className="pb-4">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-xl font-bold text-slate-900 flex items-center gap-3">
                    <Building2 className="h-6 w-6 text-blue-600" />
                    {selectedProject.name}
                  </CardTitle>
                </div>
                <p className="text-slate-600 text-base">{selectedProject.address}</p>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="flex items-center gap-3 p-3 bg-white/60 rounded-lg">
                    <div className="p-2 bg-blue-100 rounded-lg">
                      <Users className="h-5 w-5 text-blue-600" />
                    </div>
                    <div className="text-right">
                      <p className="text-2xl font-bold text-slate-900">{selectedProject.tenantCount}</p>
                      <p className="text-sm text-slate-600">דיירים פעילים</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 p-3 bg-white/60 rounded-lg">
                    <div className="p-2 bg-orange-100 rounded-lg">
                      <Wrench className="h-5 w-5 text-orange-600" />
                    </div>
                    <div className="text-right">
                      <p className="text-2xl font-bold text-slate-900">{selectedProject.pendingRequests}</p>
                      <p className="text-sm text-slate-600">קריאות פתוחות</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 p-3 bg-white/60 rounded-lg">
                    <div className="p-2 bg-red-100 rounded-lg">
                      <AlertTriangle className="h-5 w-5 text-red-600" />
                    </div>
                    <div className="text-right">
                      <p className="text-2xl font-bold text-slate-900">{selectedProject.urgentRequests}</p>
                      <p className="text-sm text-slate-600">קריאות דחופות</p>
                    </div>
                  </div>
                </div>
              </CardContent>
              <CardFooter>
                <Button variant="outline" size="sm" className="bg-white hover:bg-slate-50">
                  <ArrowRight className="ml-2 h-4 w-4" />
                  נהל פרויקט
                </Button>
              </CardFooter>
            </Card>

            {/* Primary Actions */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card className="group hover:shadow-lg transition-all duration-200 border-0 shadow-sm bg-white">
                <CardHeader className="pb-4">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-lg font-semibold text-slate-900 flex items-center gap-2">
                      קריאות שירות
                      {selectedProject.urgentRequests > 0 && (
                        <Badge variant="destructive" className="text-xs">
                          {selectedProject.urgentRequests} דחופות
                        </Badge>
                      )}
                    </CardTitle>
                    <div className="p-2 bg-blue-50 rounded-lg group-hover:bg-blue-100 transition-colors">
                      <Wrench className="h-5 w-5 text-blue-600" />
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="text-right">
                    <div className="text-3xl font-bold text-slate-900">{selectedProject.pendingRequests}</div>
                    <p className="text-sm text-slate-600">קריאות ממתינות לטיפול</p>
                  </div>
                  <div className="flex gap-2 text-xs">
                    <span className="px-2 py-1 bg-red-100 text-red-700 rounded-full">{selectedProject.urgentRequests} דחופות</span>
                    <span className="px-2 py-1 bg-yellow-100 text-yellow-700 rounded-full">{selectedProject.pendingRequests - selectedProject.urgentRequests} רגילות</span>
                  </div>
                </CardContent>
                <CardFooter className="gap-2">
                  <Button className="flex-1 bg-blue-600 hover:bg-blue-700 text-white">
                    <Wrench className="ml-2 h-4 w-4" />
                    צפה בקריאות
                  </Button>
                  <Button variant="outline" size="sm">
                    <PlusCircle className="ml-1 h-4 w-4" />
                    חדש
                  </Button>
                </CardFooter>
              </Card>

              <Card className="group hover:shadow-lg transition-all duration-200 border-0 shadow-sm bg-white">
                <CardHeader className="pb-4">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-lg font-semibold text-slate-900">הודעות לדיירים</CardTitle>
                    <div className="p-2 bg-green-50 rounded-lg group-hover:bg-green-100 transition-colors">
                      <Bell className="h-5 w-5 text-green-600" />
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="text-right">
                    <div className="text-3xl font-bold text-slate-900">12</div>
                    <p className="text-sm text-slate-600">הודעות נשלחו החודש</p>
                  </div>
                  <div className="text-xs text-slate-500">
                    הודעה אחרונה נשלחה לפני 3 ימים
                  </div>
                </CardContent>
                <CardFooter className="gap-2">
                  <Button variant="secondary" className="flex-1 bg-green-50 hover:bg-green-100 text-green-700 border-green-200">
                    <Bell className="ml-2 h-4 w-4" />
                    שלח הודעה
                  </Button>
                  <Button variant="outline" size="sm">
                    <ArrowRight className="ml-1 h-4 w-4" />
                    היסטוריה
                  </Button>
                </CardFooter>
              </Card>
            </div>
          </div>          {/* Right Column (Recent Activity) */}
          <div className="xl:col-span-1">
            <Card className="h-fit bg-white shadow-sm border-0">
              <CardHeader className="pb-4">
                <CardTitle className="text-lg font-semibold text-slate-900 flex items-center gap-2">
                  <div className="p-1 bg-blue-50 rounded">
                    <Bell className="h-4 w-4 text-blue-600" />
                  </div>
                  פעילות אחרונה
                </CardTitle>
                <CardDescription className="text-slate-600">
                  הפעילויות האחרונות בפרויקט זה
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-start gap-3 p-3 hover:bg-slate-50 rounded-lg transition-colors">
                  <Avatar className="h-9 w-9 border-2 border-white shadow-sm">
                    <AvatarImage src="/avatars/01.png" alt="Avatar" />
                    <AvatarFallback className="bg-blue-100 text-blue-700 text-xs font-semibold">אמ</AvatarFallback>
                  </Avatar>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-medium text-slate-900 truncate">אוליביה מרטין</p>
                      <span className="text-xs text-slate-500 whitespace-nowrap mr-2">לפני 5 דקות</span>
                    </div>
                    <p className="text-xs text-slate-600 mt-1 leading-relaxed">פתחה קריאת שירות חדשה: "נזילה במטבח"</p>
                    <Badge variant="outline" className="text-xs mt-2 bg-red-50 text-red-700 border-red-200">דחוף</Badge>
                  </div>
                </div>

                <div className="flex items-start gap-3 p-3 hover:bg-slate-50 rounded-lg transition-colors">
                  <Avatar className="h-9 w-9 border-2 border-white shadow-sm">
                    <AvatarImage src="/avatars/02.png" alt="Avatar" />
                    <AvatarFallback className="bg-green-100 text-green-700 text-xs font-semibold">גל</AvatarFallback>
                  </Avatar>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-medium text-slate-900 truncate">ג'קסון לי</p>
                      <span className="text-xs text-slate-500 whitespace-nowrap mr-2">לפני שעה</span>
                    </div>
                    <p className="text-xs text-slate-600 mt-1 leading-relaxed">עדכן סטטוס קריאה ל"בטיפול"</p>
                    <Badge variant="outline" className="text-xs mt-2 bg-yellow-50 text-yellow-700 border-yellow-200">בטיפול</Badge>
                  </div>
                </div>

                <div className="flex items-start gap-3 p-3 hover:bg-slate-50 rounded-lg transition-colors">
                  <Avatar className="h-9 w-9 border-2 border-white shadow-sm">
                    <AvatarImage src="/avatars/03.png" alt="Avatar" />
                    <AvatarFallback className="bg-purple-100 text-purple-700 text-xs font-semibold">אנ</AvatarFallback>
                  </Avatar>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-medium text-slate-900 truncate">איזבלה נגוין</p>
                      <span className="text-xs text-slate-500 whitespace-nowrap mr-2">לפני 3 שעות</span>
                    </div>
                    <p className="text-xs text-slate-600 mt-1 leading-relaxed">העלתה מסמך חדש: "חוזה שכירות"</p>
                    <Badge variant="outline" className="text-xs mt-2 bg-blue-50 text-blue-700 border-blue-200">מסמך</Badge>
                  </div>
                </div>

                <div className="flex items-start gap-3 p-3 hover:bg-slate-50 rounded-lg transition-colors">
                  <Avatar className="h-9 w-9 border-2 border-white shadow-sm">
                    <AvatarImage src="/avatars/04.png" alt="Avatar" />
                    <AvatarFallback className="bg-orange-100 text-orange-700 text-xs font-semibold">וק</AvatarFallback>
                  </Avatar>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-medium text-slate-900 truncate">וויליאם קים</p>
                      <span className="text-xs text-slate-500 whitespace-nowrap mr-2">לפני 5 שעות</span>
                    </div>
                    <p className="text-xs text-slate-600 mt-1 leading-relaxed">סגר קריאת שירות: "בעיית חשמל"</p>
                    <Badge variant="outline" className="text-xs mt-2 bg-green-50 text-green-700 border-green-200">הושלם</Badge>
                  </div>
                </div>

                <div className="flex items-start gap-3 p-3 hover:bg-slate-50 rounded-lg transition-colors">
                  <Avatar className="h-9 w-9 border-2 border-white shadow-sm">
                    <AvatarImage src="/avatars/05.png" alt="Avatar" />
                    <AvatarFallback className="bg-pink-100 text-pink-700 text-xs font-semibold">סד</AvatarFallback>
                  </Avatar>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-medium text-slate-900 truncate">סופיה דייוויס</p>
                      <span className="text-xs text-slate-500 whitespace-nowrap mr-2">אתמול</span>
                    </div>
                    <p className="text-xs text-slate-600 mt-1 leading-relaxed">שלחה הודעה חדשה</p>
                    <Badge variant="outline" className="text-xs mt-2 bg-slate-50 text-slate-700 border-slate-200">הודעה</Badge>
                  </div>
                </div>
              </CardContent>
              <CardFooter className="pt-4 border-t border-slate-100">
                <Button variant="outline" className="w-full text-sm hover:bg-slate-50">
                  <ArrowRight className="ml-2 h-4 w-4" />
                  הצג את כל הפעילויות
                </Button>
              </CardFooter>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ContractorHomePage;
