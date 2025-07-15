
import { Routes, Route, useLocation } from 'react-router-dom';
import { useEffect, memo } from 'react';
import TenantHomePage from '@/components/tenant/TenantHomePage';  
import TenantServiceRequestsPage from '@/components/tenant/TenantServiceRequestsPage';
import TenantAnnouncementsPage from '@/components/tenant/TenantAnnouncementsPage';
import TenantSettingsPage from '@/components/tenant/TenantSettingsPage';
import TenantDocumentsPage from '@/components/tenant/TenantDocumentsPage';
import TenantSidebar from '@/components/ui/TenantSidebar';
import TenantChangePasswordPage from '@/components/tenant/TenantChangePasswordPage';

const TenantDashboard = memo(() => {
  const location = useLocation();
  
  // Scroll to top when dashboard loads (initial mount) and when navigating between pages
  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
  }, [location.pathname]);
  
  // Enhanced scroll to top on component mount to handle login/logout cases - especially for mobile
  useEffect(() => {
    // Immediate scroll
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
    
    // Additional scroll with longer delay for mobile - wait for chat component to load
    const timer1 = setTimeout(() => {
      window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
    }, 100);
    
    // Extra scroll for mobile with even longer delay to override any chat auto-scroll
    const timer2 = setTimeout(() => {
      window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
    }, 600);
    
    return () => {
      clearTimeout(timer1);
      clearTimeout(timer2);
    };
  }, []);

  // Check if we're on the documents page to conditionally render sidebar
  const isDocumentsPage = location.pathname === '/tenant/documents';

  return (
    <div className="min-h-screen bg-gray-50" dir="rtl">
      {/* Only show sidebar for non-documents pages */}
      {!isDocumentsPage && <TenantSidebar />}
      
      {/* Main content with proper RTL padding for desktop sidebar - only when sidebar is shown */}
      <div className={!isDocumentsPage ? "lg:pr-64" : ""}>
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
});

TenantDashboard.displayName = 'TenantDashboard';

export default TenantDashboard;
