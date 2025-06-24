
import { useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { useQueryClient } from '@tanstack/react-query';

interface ProjectFormData {
  name: string;
  description: string;
  address: string;
}

export const useProjectCreation = () => {
  const { profile } = useAuth();
  const queryClient = useQueryClient();
  const [loading, setLoading] = useState(false);
  const [projectCode, setProjectCode] = useState<string>('');

  const generateAccessCode = () => {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let result = '';
    for (let i = 0; i < 6; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return result;
  };

  const createProject = async (formData: ProjectFormData) => {
    if (!profile?.id) {
      toast.error('שגיאת אימות: לא ניתן לזהות את המשתמש');
      return { success: false };
    }

    if (profile.role !== 'contractor') {
      toast.error('הרשאה נדחתה: רק קבלנים יכולים ליצור פרויקטים');
      return { success: false };
    }

    setLoading(true);
    
    try {
      console.log('Creating project for contractor:', profile.id);
      
      const { data: projectData, error: projectError } = await supabase
        .from('projects')
        .insert({
          name: formData.name.trim(),
          description: formData.description.trim() || null,
          address: formData.address.trim(),
          contractor_id: profile.id,
          status: 'planning',
        })
        .select('id, created_at')
        .single();

      if (projectError) {
        console.error('Error creating project:', projectError);
        if (projectError.code === 'PGRST116') {
          throw new Error('שגיאת הרשאות: אין לך הרשאה ליצור פרויקטים');
        } else if (projectError.code === '23505') {
          throw new Error('פרויקט עם השם הזה כבר קיים');
        } else {
          throw new Error(`שגיאה ביצירת הפרויקט: ${projectError.message || 'שגיאה לא ידועה'}`);
        }
      }

      if (!projectData) {
        throw new Error('שגיאה: לא התקבלו נתוני הפרויקט מהשרת');
      }

      console.log('Project created successfully:', projectData);

      // Generate unique access code
      let accessCode = generateAccessCode();
      let attempts = 0;
      const maxAttempts = 5;

      // Ensure code uniqueness
      while (attempts < maxAttempts) {
        const { data: existingCode } = await supabase
          .from('project_codes')
          .select('id')
          .eq('code', accessCode)
          .maybeSingle();

        if (!existingCode) break;
        
        accessCode = generateAccessCode();
        attempts++;
      }

      if (attempts >= maxAttempts) {
        throw new Error('שגיאה ביצירת קוד גישה ייחודי, אנא נסה שוב');
      }

      const { error: codeError } = await supabase
        .from('project_codes')
        .insert({
          project_id: projectData.id,
          code: accessCode,
          is_active: true,
        });

      if (codeError) {
        console.error('Error creating project code:', codeError);
        // Try to clean up the project if code creation fails
        await supabase.from('projects').delete().eq('id', projectData.id);
        throw new Error('שגיאה ביצירת קוד הגישה לפרויקט');
      }

      console.log('Project code created successfully');

      // Invalidate and update queries
      await queryClient.invalidateQueries({ queryKey: ["contractor-projects-with-codes", profile.id] });
      
      queryClient.setQueryData(
        ["contractor-projects-with-codes", profile.id],
        (oldData: any[] = []) => {
          const newProject = {
            id: projectData.id,
            name: formData.name.trim(),
            description: formData.description.trim() || null,
            address: formData.address.trim(),
            contractor_id: profile.id,
            status: 'planning',
            active_code: accessCode,
            code_exists: true,
            created_at: projectData.created_at || new Date().toISOString(),
            updated_at: projectData.created_at || new Date().toISOString(),
            start_date: null,
            end_date: null,
            project_code: null
          };
          
          return [newProject, ...oldData];
        }
      );

      setProjectCode(accessCode);
      toast.success('הפרויקט נוצר בהצלחה!');
      
      return { success: true, accessCode };
    } catch (error: any) {
      console.error('Error creating project:', error);
      const errorMessage = error?.message || 'שגיאה לא צפויה ביצירת הפרויקט';
      toast.error(errorMessage);
      return { success: false };
    } finally {
      setLoading(false);
    }
  };

  const resetProjectCode = () => {
    setProjectCode('');
  };

  return {
    loading,
    projectCode,
    createProject,
    resetProjectCode
  };
};
