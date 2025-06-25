
import { supabase } from '@/integrations/supabase/client';

/**
 * Generates a unique 6-character alphanumeric project code
 * Excludes confusing characters like 0, O, 1, I for better readability
 */
export const generateUniqueProjectCode = async (): Promise<string> => {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const codeLength = 6;
  let attempts = 0;
  const maxAttempts = 10;

  while (attempts < maxAttempts) {
    let newCode = '';
    
    // Generate random code
    for (let i = 0; i < codeLength; i++) {
      newCode += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    
    // Check if code already exists
    const { data: existingCode } = await supabase
      .from('project_codes')
      .select('id')
      .eq('code', newCode)
      .maybeSingle();
    
    if (!existingCode) {
      return newCode;
    }
    
    attempts++;
  }
  
  throw new Error('Unable to generate unique project code after maximum attempts');
};

/**
 * Validates if a project code exists and is active
 */
export const validateProjectCode = async (code: string): Promise<boolean> => {
  if (!code || code.length !== 6) {
    return false;
  }

  const { data } = await supabase
    .from('project_codes')
    .select('id')
    .eq('code', code.toUpperCase())
    .eq('is_active', true)
    .maybeSingle();

  return !!data;
};

/**
 * Creates a new project code for a project
 */
export const createProjectCode = async (projectId: string, customCode?: string): Promise<string> => {
  const code = customCode?.toUpperCase() || await generateUniqueProjectCode();
  
  // Deactivate any existing codes for this project
  await supabase
    .from('project_codes')
    .update({ is_active: false })
    .eq('project_id', projectId);
  
  // Create new active code
  const { error } = await supabase
    .from('project_codes')
    .insert({
      project_id: projectId,
      code,
      is_active: true
    });
  
  if (error) {
    throw new Error(`Failed to create project code: ${error.message}`);
  }
  
  return code;
};
