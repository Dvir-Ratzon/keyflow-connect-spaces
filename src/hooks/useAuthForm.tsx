
import { useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

interface LoginData {
  email: string;
  password: string;
}

interface SignupData {
  email: string;
  password: string;
  fullName: string;
  role: 'contractor' | 'tenant';
  projectCode?: string;
  unitNumber?: string;
}

interface ProjectCodeValidationResult {
  project_id: string;
  code: string;
  project: {
    id: string;
    name: string;
    address: string;
    contractor_id: string;
  };
}

export const useAuthForm = () => {
  const { signIn } = useAuth();
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleLogin = async (data: LoginData) => {
    setError('');
    setIsSubmitting(true);

    try {
      console.log('Attempting login for:', data.email);
      const { error } = await signIn(data.email, data.password);
      if (error) {
        console.error('Login error:', error);
        setError(error.message || 'שגיאה בהתחברות');
        toast.error('שגיאה בהתחברות');
      } else {
        toast.success('התחברות בוצעה בהצלחה!');
      }
    } catch (err) {
      console.error('Unexpected error:', err);
      setError('שגיאה בלתי צפויה');
      toast.error('שגיאה בלתי צפויה');
    } finally {
      setIsSubmitting(false);
    }
  };

  const validateProjectCode = async (projectCode: string): Promise<ProjectCodeValidationResult> => {
    console.log('Validating project code:', projectCode);
    
    const { data: codeData, error: codeError } = await supabase
      .from('project_codes')
      .select(`
        project_id,
        code,
        is_active,
        expires_at,
        project:project_id(id, name, address, contractor_id)
      `)
      .eq('code', projectCode.trim().toUpperCase())
      .eq('is_active', true)
      .maybeSingle();

    if (codeData && codeData.project) {
      if (codeData.expires_at && new Date(codeData.expires_at) < new Date()) {
        throw new Error('קוד פרויקט פג תוקף');
      }
      
      return codeData as ProjectCodeValidationResult;
    }

    const { data: projectFromAccessCode, error: projectAccessError } = await supabase
      .from('projects')
      .select('id, name, address, contractor_id')
      .eq('project_code', projectCode.trim().toUpperCase())
      .maybeSingle();
      
    if (!projectFromAccessCode) {
      throw new Error('קוד פרויקט לא תקין או לא פעיל');
    }
    
    console.log('Project code found in projects table, synchronizing...');
    
    const { error: createCodeError } = await supabase
      .from('project_codes')
      .insert({
        project_id: projectFromAccessCode.id,
        code: projectCode.trim().toUpperCase(),
        is_active: true
      });
      
    if (createCodeError) {
      console.error('Error synchronizing project code:', createCodeError);
    } else {
      console.log('Successfully synchronized project code to project_codes table');
    }
    
    return {
      project_id: projectFromAccessCode.id,
      code: projectCode.trim().toUpperCase(),
      project: projectFromAccessCode
    };
  };

  const handleSignup = async (data: SignupData) => {
    setError('');
    setIsSubmitting(true);

    try {
      if (!data.fullName.trim()) {
        setError('שם מלא נדרש');
        return;
      }

      if (data.role === 'tenant' && !data.projectCode?.trim()) {
        setError('קוד פרויקט נדרש עבור דיירים');
        return;
      }

      if (data.role === 'tenant' && data.projectCode && data.projectCode.length !== 6) {
        setError('קוד פרויקט חייב להכיל 6 תווים');
        return;
      }

      console.log('Starting signup process for:', data.email, 'role:', data.role);

      let projectData: ProjectCodeValidationResult | null = null;
      
      if (data.role === 'tenant' && data.projectCode?.trim()) {
        try {
          projectData = await validateProjectCode(data.projectCode);
          console.log('Project code validated successfully:', projectData);
        } catch (validationError: any) {
          setError(validationError.message);
          return;
        }
      }

      const signUpOptions = {
        email: data.email.trim(),
        password: data.password,
        options: {
          data: {
            full_name: data.fullName.trim(),
            role: data.role,
            ...(data.role === 'tenant' && data.projectCode && { 
              project_code: data.projectCode.toUpperCase(),
              unit_number: data.unitNumber 
            })
          },
          emailRedirectTo: data.role === 'tenant' ? undefined : `${window.location.origin}/`
        }
      };

      console.log('Creating user account...');
      const { data: authData, error: signUpError } = await supabase.auth.signUp(signUpOptions);

      if (signUpError || !authData.user) {
        console.error('Signup error:', signUpError);
        if (signUpError?.message?.includes('User already registered')) {
          setError('המשתמש כבר רשום במערכת');
        } else {
          setError(signUpError?.message || 'שגיאה בהרשמה');
        }
        toast.error('שגיאה בהרשמה');
        return;
      }

      console.log('User created successfully:', authData.user.id);

      console.log('Creating user profile...');
      const { error: profileError } = await supabase
        .from('profiles')
        .insert({
          id: authData.user.id,
          email: data.email.trim(),
          full_name: data.fullName.trim(),
          role: data.role,
        });

      if (profileError) {
        console.error('Error creating profile:', profileError);
        console.warn('Profile creation error (may be handled by trigger):', profileError);
      } else {
        console.log('Profile created successfully');
      }

      if (data.role === 'tenant' && projectData) {
        console.log("Creating project tenant link:", {
          project_id: projectData.project_id,
          tenant_id: authData.user.id,
          unit_number: data.unitNumber?.trim() || null
        });

        const { error: tenantProjectError } = await supabase
          .from("project_tenants")
          .insert({
            project_id: projectData.project_id,
            tenant_id: authData.user.id,
            unit_number: data.unitNumber?.trim() || null,
          });

        if (tenantProjectError) {
          console.error("Error linking tenant to project:", tenantProjectError);
          console.warn('Failed to link tenant to project, but user was created successfully');
        } else {
          console.log('Tenant successfully linked to project');
        }
      }

      if (data.role === 'tenant') {
        console.log('Attempting auto-login for tenant...');
        try {
          const { error: signInError } = await supabase.auth.signInWithPassword({
            email: data.email.trim(),
            password: data.password,
          });

          if (signInError) {
            console.error('Error auto-signing in:', signInError);
            setError('הרישום הושלם אך התרחשה שגיאה בהתחברות האוטומטית. אנא התחבר ידנית.');
            toast.success('הרישום הושלם בהצלחה! אנא התחבר למערכת');
            return { switchToLogin: true };
          } else {
            console.log('Auto-login successful for tenant');
            toast.success('הרישום והכניסה הושלמו בהצלחה!');
            return { success: true };
          }
        } catch (err) {
          console.error("Error auto-signing in:", err);
          toast.success('הרישום הושלם בהצלחה! אנא התחבר למערכת');
          return { switchToLogin: true };
        }
      } else {
        toast.success('הרישום הושלם בהצלחה! בדוק את המייל שלך לאימות');
        return { switchToLogin: true };
      }
    } catch (err) {
      console.error('Unexpected error:', err);
      setError('שגיאה בלתי צפויה');
      toast.error('שגיאה בלתי צפויה');
    } finally {
      setIsSubmitting(false);
    }
  };

  const clearError = () => setError('');

  return {
    error,
    isSubmitting,
    handleLogin,
    handleSignup,
    clearError
  };
};
