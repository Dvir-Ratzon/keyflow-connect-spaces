
// Simple middleware for Vite/React Router
// This file is used to document which paths should be public

// Public paths that don't require authentication
const publicPaths = [
  '/auth',
  '/login',
  '/register',
  '/login-contractor',
  '/forgot-password',    // MUST be public for password reset
  '/update-password',    // MUST be public for password reset
  '/auth/v1/verify',     // MUST be public for Supabase auth verification
  '/auth/',              // MUST be public for any auth-related paths
];

// Protected paths that require authentication
const protectedPaths = [
  '/contractor',
  '/tenant',
  '/admin',
];

// Note: In Vite/React Router, authentication is handled by the ProtectedRoute component
// This file serves as documentation for which routes should be public

// Debug info (only in development)
if (typeof window !== 'undefined' && window.location.hostname === 'localhost') {
  console.log('📋 Middleware - Public paths:', publicPaths);
  console.log('📋 Middleware - Protected paths:', protectedPaths);
}
