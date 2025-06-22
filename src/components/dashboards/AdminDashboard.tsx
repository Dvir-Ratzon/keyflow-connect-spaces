
import { useState, useEffect } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Users, Building2, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { Database } from '@/integrations/supabase/types';
import Layout from '@/components/Layout';

type Profile = Database['public']['Tables']['profiles']['Row'];
type Project = Database['public']['Tables']['projects']['Row'];
type ServiceRequest = Database['public']['Tables']['service_requests']['Row'];

const AdminDashboard = () => {
  const { profile } = useAuth();
  const [users, setUsers] = useState<Profile[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [serviceRequests, setServiceRequests] = useState<ServiceRequest[]>([]);
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalContractors: 0,
    totalTenants: 0,
    totalProjects: 0,
    totalServiceRequests: 0,
    pendingRequests: 0,
  });
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    try {
      // Fetch all users
      const { data: usersData } = await supabase
        .from('profiles')
        .select('*')
        .order('created_at', { ascending: false });

      // Fetch all projects
      const { data: projectsData } = await supabase
        .from('projects')
        .select('*')
        .order('created_at', { ascending: false });

      // Fetch all service requests
      const { data: requestsData } = await supabase
        .from('service_requests')
        .select('*')
        .order('created_at', { ascending: false });

      setUsers(usersData || []);
      setProjects(projectsData || []);
      setServiceRequests(requestsData || []);

      // Calculate stats
      const totalUsers = usersData?.length || 0;
      const totalContractors = usersData?.filter(u => u.role === 'contractor').length || 0;
      const totalTenants = usersData?.filter(u => u.role === 'tenant').length || 0;
      const totalProjects = projectsData?.length || 0;
      const totalServiceRequests = requestsData?.length || 0;
      const pendingRequests = requestsData?.filter(r => r.status === 'pending').length || 0;

      setStats({
        totalUsers,
        totalContractors,
        totalTenants,
        totalProjects,
        totalServiceRequests,
        pendingRequests,
      });
    } catch (error) {
      console.error('Error fetching admin data:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const getRoleBadge = (role: string) => {
    const roleMap = {
      admin: { label: 'מנהל', variant: 'default' as const },
      contractor: { label: 'קבלן', variant: 'secondary' as const },
      tenant: { label: 'דייר', variant: 'outline' as const },
    };
    return roleMap[role as keyof typeof roleMap] || { label: role, variant: 'outline' as const };
  };

  const getStatusBadge = (status: string) => {
    const statusMap = {
      planning: { label: 'תכנון', variant: 'secondary' as const },
      active: { label: 'פעיל', variant: 'default' as const },
      completed: { label: 'הושלם', variant: 'secondary' as const },
      paused: { label: 'מושהה', variant: 'destructive' as const },
      pending: { label: 'ממתין', variant: 'destructive' as const },
      in_progress: { label: 'בטיפול', variant: 'default' as const },
      cancelled: { label: 'בוטל', variant: 'secondary' as const },
    };
    return statusMap[status as keyof typeof statusMap] || { label: status, variant: 'secondary' as const };
  };

  const getUserName = (userId: string) => {
    const user = users.find(u => u.id === userId);
    return user?.full_name || 'משתמש לא ידוע';
  };

  const getProjectName = (projectId: string) => {
    const project = projects.find(p => p.id === projectId);
    return project?.name || 'פרויקט לא ידוע';
  };

  if (loading) {
    return (
      <Layout title="לוח בקרה - מנהל">
        <div className="animate-pulse space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-6">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="h-32 bg-gray-200 rounded-lg"></div>
            ))}
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout title="לוח בקרה - מנהל">
      <div className="space-y-6">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">סה"כ משתמשים</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.totalUsers}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">קבלנים</CardTitle>
              <Building2 className="h-4 w-4 text-blue-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-blue-600">{stats.totalContractors}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">דיירים</CardTitle>
              <Users className="h-4 w-4 text-green-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">{stats.totalTenants}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">פרויקטים</CardTitle>
              <Building2 className="h-4 w-4 text-purple-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-purple-600">{stats.totalProjects}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">קריאות שירות</CardTitle>
              <CheckCircle2 className="h-4 w-4 text-orange-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-orange-600">{stats.totalServiceRequests}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">קריאות ממתינות</CardTitle>
              <AlertTriangle className="h-4 w-4 text-red-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-red-600">{stats.pendingRequests}</div>
            </CardContent>
          </Card>
        </div>

        {/* Data Tables */}
        <Tabs defaultValue="users" className="space-y-4">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="users">משתמשים</TabsTrigger>
            <TabsTrigger value="projects">פרויקטים</TabsTrigger>
            <TabsTrigger value="requests">קריאות שירות</TabsTrigger>
          </TabsList>

          <TabsContent value="users">
            <Card>
              <CardHeader>
                <CardTitle>כל המשתמשים</CardTitle>
                <CardDescription>רשימת כל המשתמשים במערכת</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="text-right">שם מלא</TableHead>
                        <TableHead className="text-right">אימייל</TableHead>
                        <TableHead className="text-right">תפקיד</TableHead>
                        <TableHead className="text-right">טלפון</TableHead>
                        <TableHead className="text-right">תאריך הצטרפות</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {users.map((user) => {
                        const roleInfo = getRoleBadge(user.role);
                        return (
                          <TableRow key={user.id}>
                            <TableCell className="font-medium">{user.full_name}</TableCell>
                            <TableCell>{user.email}</TableCell>
                            <TableCell>
                              <Badge variant={roleInfo.variant}>{roleInfo.label}</Badge>
                            </TableCell>
                            <TableCell>{user.phone || 'לא הוזן'}</TableCell>
                            <TableCell>
                              {new Date(user.created_at || '').toLocaleDateString('he-IL')}
                            </TableCell>
                          </TableRow>
                        );
                      })}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="projects">
            <Card>
              <CardHeader>
                <CardTitle>כל הפרויקטים</CardTitle>
                <CardDescription>רשימת כל הפרויקטים במערכת</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="text-right">שם הפרויקט</TableHead>
                        <TableHead className="text-right">קבלן</TableHead>
                        <TableHead className="text-right">כתובת</TableHead>
                        <TableHead className="text-right">קוד גישה</TableHead>
                        <TableHead className="text-right">סטטוס</TableHead>
                        <TableHead className="text-right">תאריך יצירה</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {projects.map((project) => {
                        const statusInfo = getStatusBadge(project.status || 'planning');
                        return (
                          <TableRow key={project.id}>
                            <TableCell className="font-medium">{project.name}</TableCell>
                            <TableCell>{getUserName(project.contractor_id)}</TableCell>
                            <TableCell>{project.address}</TableCell>
                            <TableCell className="font-mono">{project.access_code}</TableCell>
                            <TableCell>
                              <Badge variant={statusInfo.variant}>{statusInfo.label}</Badge>
                            </TableCell>
                            <TableCell>
                              {new Date(project.created_at || '').toLocaleDateString('he-IL')}
                            </TableCell>
                          </TableRow>
                        );
                      })}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="requests">
            <Card>
              <CardHeader>
                <CardTitle>כל קריאות השירות</CardTitle>
                <CardDescription>רשימת כל קריאות השירות במערכת</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="text-right">כותרת</TableHead>
                        <TableHead className="text-right">פרויקט</TableHead>
                        <TableHead className="text-right">דייר</TableHead>
                        <TableHead className="text-right">קבלן</TableHead>
                        <TableHead className="text-right">קטגוריה</TableHead>
                        <TableHead className="text-right">סטטוס</TableHead>
                        <TableHead className="text-right">תאריך</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {serviceRequests.map((request) => {
                        const statusInfo = getStatusBadge(request.status || 'pending');
                        return (
                          <TableRow key={request.id}>
                            <TableCell className="font-medium">{request.title}</TableCell>
                            <TableCell>{getProjectName(request.project_id)}</TableCell>
                            <TableCell>{getUserName(request.tenant_id)}</TableCell>
                            <TableCell>{getUserName(request.contractor_id)}</TableCell>
                            <TableCell>{request.category}</TableCell>
                            <TableCell>
                              <Badge variant={statusInfo.variant}>{statusInfo.label}</Badge>
                            </TableCell>
                            <TableCell>
                              {new Date(request.created_at || '').toLocaleDateString('he-IL')}
                            </TableCell>
                          </TableRow>
                        );
                      })}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </Layout>
  );
};

export default AdminDashboard;
