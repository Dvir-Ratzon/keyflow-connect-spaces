
// Simple middleware for Vite/React Router
// This file is used to document which paths should be public

// Public paths that don't require authentication
const publicPaths = [
  '/auth',
  '/login',
  '/register',
  '/login-contractor',
  '/forgot-password',    // MUST be public for password reset flow
  '/reset-password',     // MUST be public for Supabase recovery links - users access this BEFORE authentication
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
// The /reset-password route is intentionally public because:
// 1. Users access it via email links when NOT authenticated
// 2. The page itself handles token validation and session creation
// 3. Authentication happens WITHIN the component, not before accessing it
console.log('📋 Middleware - Public paths:', publicPaths);
console.log('📋 Middleware - Protected paths:', protectedPaths);
console.log('🔐 Middleware - /reset-password is PUBLIC for recovery link access');
