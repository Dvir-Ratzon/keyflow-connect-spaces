import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from 'sonner';
import { AuthProvider, useAuth } from '@/hooks/useAuth';
import { Component, ErrorInfo, ReactNode } from 'react';
import { useAuthRedirect } from '@/hooks/useAuthRedirect';

// Pages
import Auth from '@/pages/Auth';
import ForgotPassword from '@/pages/ForgotPassword';
import ResetPassword from '@/pages/ResetPassword';

// Dashboards
import TenantDashboard from '@/components/dashboards/TenantDashboard';
import ContractorDashboard from '@/components/dashboards/ContractorDashboard';
import AdminDashboard from '@/components/dashboards/AdminDashboard';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5, // 5 minutes
      retry: (failureCount, error) => {
        // Don't retry on auth errors
        if (error?.message?.includes('auth') || error?.message?.includes('401')) {
          return false;
        }
        return failureCount < 2;
      },
      refetchOnWindowFocus: false,
    },
  },
});

interface ErrorBoundaryState {
  hasError: boolean;
  error?: Error;
}

interface ErrorBoundaryProps {
  children: ReactNode;
}

class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Error boundary caught an error:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50" dir="rtl">
          <div className="text-center p-6 bg-white rounded-lg shadow-lg max-w-md">
            <h2 className="text-xl font-bold text-red-600 mb-4">שגיאה במערכת</h2>
            <p className="text-gray-600 mb-4">אירעה שגיאה לא צפויה. אנא נסה שוב.</p>
            <button
              onClick={() => this.setState({ hasError: false })}
              className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600"
            >
              נסה שוב
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

const AppRoutes = () => {
  const { user, profile, loading } = useAuth();

  // Show loading spinner while auth and profile data are being loaded
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50" dir="rtl">
        <div className="flex flex-col items-center gap-4">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          <p className="text-gray-600 text-lg">טוען המערכת...</p>
        </div>
      </div>
    );
  }

  // Not authenticated - show auth pages
  if (!user) {
    return (
      <Routes>
        <Route path="/auth" element={<Auth />} />
        <Route path="/signup-contractor" element={<ContractorSignup />} />
        <Route path="/login-contractor" element={<ContractorLogin />} />
        <Route path="/reset-password" element={<ResetPassword />} />
        <Route path="*" element={<Navigate to="/auth" replace />} />
      </Routes>
    );
  }

  // Authenticated but no profile data yet - show loading
  if (!profile) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50" dir="rtl">
        <div className="flex flex-col items-center gap-4">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          <p className="text-gray-600 text-lg">טוען נתוני משתמש...</p>
        </div>
      </div>
    );
  }

  // Authenticated with profile - show role-based dashboards
  const getDefaultRedirect = () => {
    switch (profile.role) {
      case 'contractor':
        return '/contractor';
      case 'tenant':
        return '/tenant';
      case 'admin':
        return '/admin';
      default:
        console.warn('Unknown user role:', profile.role);
        return '/tenant';
    }
  };

  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/auth" element={<Auth />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/reset-password" element={<ResetPassword />} />

      {/* Protected routes */}
      <Route element={<ContractorProtectedRoute />}>
        <Route path="/contractor/*" element={<ContractorDashboard />} />
      </Route>
      <Route element={<TenantProtectedRoute />}>
        <Route path="/tenant/*" element={<TenantDashboard />} />
      </Route>
      <Route element={<AdminProtectedRoute />}>
        <Route path="/admin/*" element={<AdminDashboard />} />
      </Route>
      <Route path="/change-password" element={<ChangePassword />} />
      <Route path="/" element={<Navigate to={getDefaultRedirect()} replace />} />
      <Route path="*" element={<Navigate to={getDefaultRedirect()} replace />} />
    </Routes>
  );
};

function App() {
  useAuthRedirect(); // הוספת ה-Hook כאן

  return (
    <ErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <Router>
          <AuthProvider>
            <AppRoutes />
            <Toaster position="top-center" dir="rtl" />
          </AuthProvider>
        </Router>
      </QueryClientProvider>
    </ErrorBoundary>
  );
}

export default App;
