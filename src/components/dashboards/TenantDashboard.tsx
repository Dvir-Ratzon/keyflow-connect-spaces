import { Routes, Route } from 'react-router-dom';
import TenantHomePage from '@/components/tenant/TenantHomePage';  
import TenantServiceRequestsPage from '@/components/tenant/TenantServiceRequestsPage';
import TenantAnnouncementsPage from '@/components/tenant/TenantAnnouncementsPage';
import TenantSettingsPage from '@/components/tenant/TenantSettingsPage';
import TenantDocumentsPage from '@/components/tenant/TenantDocumentsPage';
import TenantSidebar from '@/components/ui/TenantSidebar';
import TenantChangePasswordPage from '@/components/tenant/TenantChangePasswordPage';
import BrandedHeader from '@/components/ui/BrandedHeader';
import { useAuth } from '@/hooks/useAuth';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

const TenantDashboard = () => {
  const { profile } = useAuth();
  const { data: tenantProjects, isLoading, error } = useQuery({
    queryKey: ['tenant-projects', profile?.id],
    queryFn: async () => {
      if (!profile?.id) return [];
      const { data, error } = await supabase
        .from('project_tenants')
        .select('project:project_id (contractor_id)')
        .eq('tenant_id', profile.id);
      if (error) throw error;
      return data?.map(pt => pt.project?.contractor_id).filter(Boolean) || [];
    },
    enabled: !!profile?.id,
  });

  // טיפול במצבי טעינה/שגיאה/אין פרויקטים
  if (!profile?.id) {
    return <div className="min-h-screen flex items-center justify-center bg-gray-50 text-xl" dir="rtl">לא נמצא משתמש מחובר</div>;
  }
  if (isLoading || tenantProjects === undefined) {
    return <div className="min-h-screen flex items-center justify-center bg-gray-50 text-xl" dir="rtl">טוען נתוני פרויקטים...</div>;
  }
  if (error) {
    return <div className="min-h-screen flex items-center justify-center bg-gray-50 text-xl text-red-600" dir="rtl">שגיאה בטעינת נתוני פרויקטים</div>;
  }
  if (!tenantProjects || tenantProjects.length === 0) {
    return <div className="min-h-screen flex items-center justify-center bg-gray-50 text-xl" dir="rtl">לא נמצאו פרויקטים לדייר זה</div>;
  }
  const contractorId = tenantProjects[0] || undefined;

  return (
    <div className="min-h-screen bg-gray-50" dir="rtl">
      <TenantSidebar />
      
      {/* Main content with proper RTL padding for desktop sidebar */}
      <div className="md:pr-64">
        <div className="p-4 md:p-8">
          {contractorId && <BrandedHeader contractorId={contractorId} showFullBranding className="mb-6" />}
        </div>
        <main className="min-h-screen">
          <Routes>
            <Route index element={<TenantHomePage />} />
            <Route path="service-requests" element={<TenantServiceRequestsPage />} />
            <Route path="announcements" element={<TenantAnnouncementsPage />} />
            <Route path="documents" element={<TenantDocumentsPage />} />
            <Route path="settings" element={<TenantSettingsPage />} />
            <Route path="change-password" element={<TenantChangePasswordPage />} />
            {/* Catch-all route for 404 within tenant dashboard */}
            <Route path="*" element={
              <div className="text-center py-12 p-8" dir="rtl">
                <h2 className="text-2xl font-bold text-gray-900 mb-4">דף לא נמצא</h2>
                <p className="text-gray-600 mb-6">הדף שאתה מחפש לא קיים</p>
                <button 
                  onClick={() => window.location.href = '/tenant'} 
                  className="bg-green-600 text-white px-6 py-3 rounded-lg hover:bg-green-700 transition-colors"
                >
                  חזור לדף הבית
                </button>
              </div>
            } />
          </Routes>
        </main>
      </div>
    </div>
  );
};

export default TenantDashboard;
