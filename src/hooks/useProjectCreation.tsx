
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
      toast.error('לא ניתן לזהות את המשתמש');
      return { success: false };
    }

    if (profile.role !== 'contractor') {
      toast.error('רק קבלנים יכולים ליצור פרויקטים');
      return { success: false };
    }

    setLoading(true);
    
    try {
      console.log('Creating project for contractor:', profile.id);
      
      const accessCode = generateAccessCode();
      
      const { data: projectData, error: projectError } = await supabase
        .from('projects')
        .insert({
          name: formData.name.trim(),
          description: formData.description.trim() || null,
          address: formData.address.trim(),
          contractor_id: profile.id,
          access_code: accessCode,
          status: 'planning',
        })
        .select('id, created_at')
        .single();

      if (projectError) {
        console.error('Error creating project:', projectError);
        throw new Error(`שגיאה ביצירת הפרויקט: ${projectError.message}`);
      }

      console.log('Project created successfully:', projectData);

      const { error: codeError } = await supabase
        .from('project_codes')
        .insert({
          project_id: projectData.id,
          code: accessCode,
          is_active: true,
        });

      if (codeError) {
        console.error('Error creating project code:', codeError);
      } else {
        console.log('Project code created successfully in project_codes table');
      }

      queryClient.invalidateQueries({ queryKey: ["contractor-projects-with-codes", profile.id] });
      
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
            access_code: accessCode,
            active_code: accessCode,
            code_exists: false,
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
      toast.error(error.message || 'שגיאה ביצירת הפרויקט');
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
