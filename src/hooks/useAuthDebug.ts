import { useEffect } from 'react';
import { useAuth } from './useAuth';
import { useTenantProject } from './useTenantProject';

// Debug hook to monitor auth and project state
export const useAuthDebug = () => {
  const { profile, user, session } = useAuth();
  const { data: projectData, isLoading: projectLoading, error: projectError } = useTenantProject();

  useEffect(() => {
    console.group('🔍 Auth & Project Debug');
    console.log('Session:', session ? {
      user_id: session.user.id,
      expires_at: session.expires_at,
      access_token: session.access_token ? 'Present' : 'Missing'
    } : 'No session');
    
    console.log('User:', user ? {
      id: user.id,
      email: user.email,
      role: user.user_metadata?.role
    } : 'No user');
    
    console.log('Profile:', profile ? {
      id: profile.id,
      email: profile.email,
      role: profile.role,
      full_name: profile.full_name
    } : 'No profile');
    
    console.log('Project:', {
      data: projectData ? {
        id: projectData.id,
        name: projectData.name,
        contractor: projectData.contractor?.id
      } : 'No project data',
      loading: projectLoading,
      error: projectError?.message
    });
    
    console.groupEnd();
  }, [session, user, profile, projectData, projectLoading, projectError]);

  return {
    hasAuth: !!session && !!user && !!profile,
    hasProject: !!projectData,
    isReady: !!session && !!user && !!profile && !!projectData && !projectLoading,
    authIssue: !session ? 'No session' : !user ? 'No user' : !profile ? 'No profile' : null,
    projectIssue: projectLoading ? 'Loading' : projectError ? projectError.message : !projectData ? 'No project data' : null
  };
};