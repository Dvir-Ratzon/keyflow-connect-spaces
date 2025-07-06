
import { Suspense } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider } from "@/hooks/useAuth";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { OptimizedErrorBoundary } from "@/components/OptimizedErrorBoundary";
import { PageSkeleton, DashboardSkeleton } from "@/components/ui/optimized-loading-states";

// Lazy imports
import {
  TenantDashboard,
  ContractorDashboard,
  TenantHomePage,
  TenantServiceRequestsPage,
  TenantAnnouncementsPage,
  TenantSettingsPage,
  ContractorHomePage,
  ContractorServiceRequestsPage,
  ContractorProjectsPage,
  ContractorTenantsPage,
  ContractorSettingsPage
} from "@/components/LazyComponents";

// Fix imports to use correct page paths
import LoginPage from "@/pages/Auth";
import RegisterPage from "@/pages/Auth";
import LandingPage from "@/pages/Index";
import NotFoundPage from "@/pages/NotFound";

// Optimized QueryClient configuration - fix cacheTime to gcTime
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000, // 5 minutes
      gcTime: 30 * 60 * 1000, // 30 minutes (was cacheTime)
      refetchOnWindowFocus: false,
      retry: 2,
    },
    mutations: {
      retry: 1,
    },
  },
});

function App() {
  return (
    <OptimizedErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <AuthProvider>
          <TooltipProvider>
            <BrowserRouter>
              <div className="min-h-screen" dir="rtl">
                <Suspense fallback={<PageSkeleton><DashboardSkeleton /></PageSkeleton>}>
                  <Routes>
                    <Route path="/" element={<LandingPage />} />
                    <Route path="/login" element={<LoginPage />} />
                    <Route path="/register" element={<RegisterPage />} />

                    {/* Optimized tenant routes with lazy loading */}
                    <Route
                      path="/tenant"
                      element={
                        <ProtectedRoute requiredRole="tenant">
                          <Suspense fallback={<PageSkeleton><DashboardSkeleton /></PageSkeleton>}>
                            <TenantDashboard />
                          </Suspense>
                        </ProtectedRoute>
                      }
                    />
                    <Route
                      path="/tenant/home"
                      element={
                        <ProtectedRoute requiredRole="tenant">
                          <Suspense fallback={<PageSkeleton><DashboardSkeleton /></PageSkeleton>}>
                            <TenantHomePage />
                          </Suspense>
                        </ProtectedRoute>
                      }
                    />
                    <Route
                      path="/tenant/service-requests"
                      element={
                        <ProtectedRoute requiredRole="tenant">
                          <Suspense fallback={<PageSkeleton />}>
                            <TenantServiceRequestsPage />
                          </Suspense>
                        </ProtectedRoute>
                      }
                    />
                    <Route
                      path="/tenant/announcements"
                      element={
                        <ProtectedRoute requiredRole="tenant">
                          <Suspense fallback={<PageSkeleton />}>
                            <TenantAnnouncementsPage />
                          </Suspense>
                        </ProtectedRoute>
                      }
                    />
                    <Route
                      path="/tenant/settings"
                      element={
                        <ProtectedRoute requiredRole="tenant">
                          <Suspense fallback={<PageSkeleton />}>
                            <TenantSettingsPage />
                          </Suspense>
                        </ProtectedRoute>
                      }
                    />

                    {/* Optimized contractor routes with lazy loading */}
                    <Route
                      path="/contractor"
                      element={
                        <ProtectedRoute requiredRole="contractor">
                          <Suspense fallback={<PageSkeleton><DashboardSkeleton /></PageSkeleton>}>
                            <ContractorDashboard />
                          </Suspense>
                        </ProtectedRoute>
                      }
                    />
                    <Route
                      path="/contractor/home"
                      element={
                        <ProtectedRoute requiredRole="contractor">
                          <Suspense fallback={<PageSkeleton><DashboardSkeleton /></PageSkeleton>}>
                            <ContractorHomePage />
                          </Suspense>
                        </ProtectedRoute>
                      }
                    />
                    <Route
                      path="/contractor/service-requests"
                      element={
                        <ProtectedRoute requiredRole="contractor">
                          <Suspense fallback={<PageSkeleton />}>
                            <ContractorServiceRequestsPage />
                          </Suspense>
                        </ProtectedRoute>
                      }
                    />
                    <Route
                      path="/contractor/projects"
                      element={
                        <ProtectedRoute requiredRole="contractor">
                          <Suspense fallback={<PageSkeleton />}>
                            <ContractorProjectsPage />
                          </Suspense>
                        </ProtectedRoute>
                      }
                    />
                    <Route
                      path="/contractor/tenants"
                      element={
                        <ProtectedRoute requiredRole="contractor">
                          <Suspense fallback={<PageSkeleton />}>
                            <ContractorTenantsPage />
                          </Suspense>
                        </ProtectedRoute>
                      }
                    />
                    <Route
                      path="/contractor/settings"
                      element={
                        <ProtectedRoute requiredRole="contractor">
                          <Suspense fallback={<PageSkeleton />}>
                            <ContractorSettingsPage />
                          </Suspense>
                        </ProtectedRoute>
                      }
                    />

                    <Route path="*" element={<NotFoundPage />} />
                  </Routes>
                </Suspense>
                <Toaster />
              </div>
            </BrowserRouter>
          </TooltipProvider>
        </AuthProvider>
      </QueryClientProvider>
    </OptimizedErrorBoundary>
  );
}

export default App;
