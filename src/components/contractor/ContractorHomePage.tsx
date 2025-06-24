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
    <div className="min-h-screen bg-background text-foreground p-4 sm:p-6 md:p-8" dir="rtl">
      <div className="max-w-7xl mx-auto space-y-8">

        {/* 1. Page Header */}
        <header className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="text-right">
            <h1 className="text-2xl font-bold text-foreground">
              ברוך הבא, {profile?.full_name || 'קבלן'}!
            </h1>
            <p className="text-muted-foreground">
              כאן תוכל לנהל את כל הפרויקטים שלך במקום אחד.
            </p>
          </div>
          <div className="w-full sm:w-auto min-w-[300px]">
            <Select value={selectedProjectId} onValueChange={setSelectedProjectId}>
              <SelectTrigger className="h-11">
                <div className="flex items-center gap-2">
                  <Building2 className="h-5 w-5 text-muted-foreground" />
                  <SelectValue placeholder="בחר פרויקט..." />
                </div>
              </SelectTrigger>
              <SelectContent>
                {mockProjects.map((project) => (
                  <SelectItem key={project.id} value={project.id}>
                    <div className="flex items-center gap-3 text-right">
                      <div className="font-semibold">{project.name}</div>
                      <div className="text-sm text-muted-foreground">{project.address}</div>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </header>

        {/* 2. Main Dashboard Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

          {/* Left Column */}
          <div className="lg:col-span-2 space-y-6">

            {/* Project Overview Card */}
            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-lg font-semibold">{selectedProject.name}</CardTitle>
                <Building2 className="h-5 w-5 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground mb-4">{selectedProject.address}</p>
                <div className="flex items-center space-x-4 space-x-reverse text-sm text-muted-foreground">
                  <div className="flex items-center">
                    <Users className="ml-1 h-4 w-4" />
                    {selectedProject.tenantCount} דיירים
                  </div>
                  <div className="flex items-center">
                    <Wrench className="ml-1 h-4 w-4" />
                    {selectedProject.pendingRequests} קריאות פתוחות
                  </div>
                  <div className="flex items-center">
                    <AlertTriangle className="ml-1 h-4 w-4 text-destructive" />
                    {selectedProject.urgentRequests} קריאות דחופות
                  </div>
                </div>
              </CardContent>
              <CardFooter>
                <Button variant="outline" size="sm">
                  <ArrowRight className="ml-2 h-4 w-4" />
                  נהל פרויקט
                </Button>
              </CardFooter>
            </Card>

            {/* Primary Actions */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Card className="hover:bg-muted/50 transition-colors">
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-base font-medium">קריאות שירות</CardTitle>
                  <Wrench className="h-5 w-5 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{selectedProject.pendingRequests}</div>
                  <p className="text-xs text-muted-foreground">קריאות ממתינות לטיפול</p>
                </CardContent>
                <CardFooter>
                  <Button className="w-full relative">
                    <PlusCircle className="ml-2 h-4 w-4" />
                    פתח קריאה חדשה
                    {selectedProject.urgentRequests > 0 && (
                      <Badge variant="destructive" className="absolute -top-2 -right-2">
                        {selectedProject.urgentRequests} דחופות
                      </Badge>
                    )}
                  </Button>
                </CardFooter>
              </Card>
              <Card className="hover:bg-muted/50 transition-colors">
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-base font-medium">הודעות לדיירים</CardTitle>
                  <Bell className="h-5 w-5 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">12</div>
                  <p className="text-xs text-muted-foreground">הודעות נשלחו החודש</p>
                </CardContent>
                <CardFooter>
                  <Button variant="secondary" className="w-full">
                    <PlusCircle className="ml-2 h-4 w-4" />
                    שלח הודעה חדשה
                  </Button>
                </CardFooter>
              </Card>
            </div>
          </div>

          {/* Right Column (Recent Activity) */}
          <div className="lg:col-span-1">
            <Card className="h-full flex flex-col">
              <CardHeader>
                <CardTitle>פעילות אחרונה</CardTitle>
                <CardDescription>
                  הפעילויות האחרונות בפרויקט זה
                </CardDescription>
              </CardHeader>
              <CardContent className="grid gap-6 flex-grow">
                <div className="flex items-center gap-4">
                  <Avatar className="h-10 w-10 border">
                    <AvatarImage src="/avatars/01.png" alt="Avatar" />
                    <AvatarFallback>אמ</AvatarFallback>
                  </Avatar>
                  <div className="grid gap-1 text-sm">
                    <p className="font-medium leading-none">אוליביה מרטין</p>
                    <p className="text-muted-foreground">פתחה קריאת שירות חדשה</p>
                  </div>
                  <div className="mr-auto font-medium text-xs text-muted-foreground">לפני 5 דקות</div>
                </div>
                <div className="flex items-center gap-4">
                  <Avatar className="h-10 w-10 border">
                    <AvatarImage src="/avatars/02.png" alt="Avatar" />
                    <AvatarFallback>גל</AvatarFallback>
                  </Avatar>
                  <div className="grid gap-1 text-sm">
                    <p className="font-medium leading-none">ג'קסון לי</p>
                    <p className="text-muted-foreground">עדכן סטטוס קריאה ל"בטיפול"</p>
                  </div>
                  <div className="mr-auto font-medium text-xs text-muted-foreground">לפני שעה</div>
                </div>
                <div className="flex items-center gap-4">
                  <Avatar className="h-10 w-10 border">
                    <AvatarImage src="/avatars/03.png" alt="Avatar" />
                    <AvatarFallback>אנ</AvatarFallback>
                  </Avatar>
                  <div className="grid gap-1 text-sm">
                    <p className="font-medium leading-none">איזבלה נגוין</p>
                    <p className="text-muted-foreground">העלתה מסמך חדש</p>
                  </div>
                  <div className="mr-auto font-medium text-xs text-muted-foreground">לפני 3 שעות</div>
                </div>
                <div className="flex items-center gap-4">
                  <Avatar className="h-10 w-10 border">
                    <AvatarImage src="/avatars/04.png" alt="Avatar" />
                    <AvatarFallback>וק</AvatarFallback>
                  </Avatar>
                  <div className="grid gap-1 text-sm">
                    <p className="font-medium leading-none">וויליאם קים</p>
                    <p className="text-muted-foreground">סגר קריאת שירות</p>
                  </div>
                  <div className="mr-auto font-medium text-xs text-muted-foreground">לפני 5 שעות</div>
                </div>
                <div className="flex items-center gap-4">
                  <Avatar className="h-10 w-10 border">
                    <AvatarImage src="/avatars/05.png" alt="Avatar" />
                    <AvatarFallback>סד</AvatarFallback>
                  </Avatar>
                  <div className="grid gap-1 text-sm">
                    <p className="font-medium leading-none">סופיה דייוויס</p>
                    <p className="text-muted-foreground">שלחה הודעה חדשה</p>
                  </div>
                  <div className="mr-auto font-medium text-xs text-muted-foreground">אתמול</div>
                </div>
              </CardContent>
              <CardFooter>
                <Button variant="outline" className="w-full">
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
