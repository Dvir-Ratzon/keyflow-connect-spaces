
import { createMiddlewareClient } from '@supabase/auth-helpers-nextjs';
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

// Public paths that don't require authentication
const publicPaths = [
  '/auth',
  '/login',
  '/register',
  '/login-contractor',
  '/forgot-password',    // MUST be public for password reset
  '/reset-password',     // MUST be public for password reset
];

// Protected paths that require authentication
const protectedPaths = [
  '/contractor',
  '/tenant',
  '/admin',
];

export async function middleware(request: NextRequest) {
  const { pathname, searchParams } = request.nextUrl;
  
  console.log('🔍 Middleware - Processing path:', pathname);

  // Check if this is a recovery/password reset flow
  const isRecoveryFlow = searchParams.has('token') && searchParams.get('type') === 'recovery';
  const hasRecoveryToken = searchParams.has('token') || request.nextUrl.hash.includes('recovery');
  
  if (isRecoveryFlow || hasRecoveryToken) {
    console.log('🔑 Middleware - Recovery flow detected, redirecting to reset-password');
    const resetUrl = new URL('/reset-password', request.url);
    // Preserve all query parameters and hash for the reset page
    resetUrl.search = request.nextUrl.search;
    return NextResponse.redirect(resetUrl);
  }

  // Allow public access to password reset pages and other public routes
  if (publicPaths.some(path => pathname.startsWith(path))) {
    console.log('✅ Middleware - Public path allowed:', pathname);
    return NextResponse.next();
  }

  // Static files and API routes should pass through
  if (
    pathname.startsWith('/_next') ||
    pathname.startsWith('/api') ||
    pathname.includes('.')
  ) {
    return NextResponse.next();
  }

  try {
    const res = NextResponse.next();
    const supabase = createMiddlewareClient({ req: request, res });
    
    const { data: { session }, error } = await supabase.auth.getSession();
    
    if (error) {
      console.error('❌ Middleware - Auth error:', error);
    }

    console.log('🔐 Middleware - Session check:', {
      hasSession: !!session,
      userId: session?.user?.id,
      path: pathname
    });

    // Check if the current path requires authentication
    const requiresAuth = protectedPaths.some(path => pathname.startsWith(path));

    if (requiresAuth && !session) {
      console.log('🚫 Middleware - Protected route without session, redirecting to auth');
      const redirectUrl = new URL('/auth', request.url);
      return NextResponse.redirect(redirectUrl);
    }

    // If user is authenticated and trying to access auth pages (but not during recovery), redirect to appropriate dashboard
    if (session && publicPaths.some(path => pathname === path) && !isRecoveryFlow && !hasRecoveryToken) {
      console.log('🔄 Middleware - Authenticated user on public path, checking for redirect');
      
      // Get user profile to determine role
      const { data: profile } = await supabase
        .from('profiles')
        .select('role')
        .eq('id', session.user.id)
        .single();

      if (profile?.role) {
        const dashboardPath = `/${profile.role}`;
        console.log('🏠 Middleware - Redirecting to dashboard:', dashboardPath);
        const redirectUrl = new URL(dashboardPath, request.url);
        return NextResponse.redirect(redirectUrl);
      }
    }

    return res;
  } catch (error) {
    console.error('❌ Middleware - Unexpected error:', error);
    // On error, allow the request to continue to avoid breaking the app
    return NextResponse.next();
  }
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - public folder
     */
    '/((?!_next/static|_next/image|favicon.ico|public/).*)',
  ],
};
