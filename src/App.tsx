
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "@/hooks/useAuth";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { useAuth } from "@/hooks/useAuth";
import Index from "./pages/Index";
import Auth from "./pages/Auth";
import ContractorLogin from "./pages/ContractorLogin";
import ContractorSignup from "./pages/ContractorSignup";
import ForgotPassword from "./pages/ForgotPassword";
import UpdatePassword from "./pages/UpdatePassword";
import NotFound from "./pages/NotFound";
import ContractorDashboard from "./components/dashboards/ContractorDashboard";
import TenantDashboard from "./components/dashboards/TenantDashboard";
import { useDynamicFavicon } from "@/hooks/useDynamicFavicon";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

// Component to handle automatic redirection based on user role
const RoleBasedRedirect = () => {
  const { profile, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!profile) {
    return <Index />;
  }

  // Redirect based on user role
  if (profile.role === 'contractor') {
    return <Navigate to="/contractor" replace />;
  } else if (profile.role === 'tenant') {
    return <Navigate to="/tenant" replace />;
  } else {
    return <Navigate to="/auth" replace />;
  }
};

const AppContent = () => {
  useDynamicFavicon();
  
  return (
    <>
      <TooltipProvider>
        <Toaster />
        <BrowserRouter>
          <Routes>
            <Route path="/auth" element={<Auth />} />
            <Route path="/contractor/login" element={<ContractorLogin />} />
            <Route path="/contractor/signup" element={<ContractorSignup />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />
            <Route path="/update-password" element={<UpdatePassword />} />
            <Route
              path="/"
              element={<RoleBasedRedirect />}
            />
            <Route
              path="/contractor/*"
              element={
                <ProtectedRoute requiredRole="contractor">
                  <ContractorDashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/tenant/*"
              element={
                <ProtectedRoute requiredRole="tenant">
                  <TenantDashboard />
                </ProtectedRoute>
              }
            />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </TooltipProvider>
    </>
  );
};

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <AppContent />
      </AuthProvider>
    </QueryClientProvider>
  );
}

export default App;
