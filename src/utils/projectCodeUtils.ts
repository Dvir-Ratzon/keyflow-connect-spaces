
import { supabase } from '@/integrations/supabase/client';
import {
  hyphenateProjectCode,
  isValidProjectCode,
  normalizeProjectCode,
  PROJECT_CODE_CHARACTERS,
  PROJECT_CODE_LENGTH,
} from './projectCode';

/**
 * Generates a unique 6-character alphanumeric project code
 * Excludes confusing characters like 0, O, 1, I for better readability
 */
export const generateUniqueProjectCode = async (): Promise<string> => {
  const chars = PROJECT_CODE_CHARACTERS;
  const codeLength = PROJECT_CODE_LENGTH;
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

export interface ProjectCodeServerValidation {
  projectId: string;
  contractorId: string;
  projectName: string;
  /** The exact representation matched by the server, for signup metadata. */
  validatedCode: string;
}

const isRetryableProjectCodeError = (message: string): boolean =>
  message.includes('Invalid, inactive, or expired project code') ||
  message.includes('Invalid project code format');

/**
 * Validates both stored code formats without changing database data or policies.
 * The live secure RPC currently accepts only XXX-XXX, while existing compact rows
 * are accepted by the older RPC; both RPCs enforce active status and expiry.
 */
export const validateProjectCodeOnServer = async (code: string): Promise<ProjectCodeServerValidation | null> => {
  if (!isValidProjectCode(code)) {
    return null;
  }

  const compactCode = normalizeProjectCode(code);
  const hyphenatedCode = hyphenateProjectCode(code);
  const attempts = code.trim().includes('-')
    ? [
        { inputCode: hyphenatedCode, secure: true },
        { inputCode: compactCode, secure: false },
      ]
    : [
        { inputCode: compactCode, secure: false },
        { inputCode: hyphenatedCode, secure: true },
      ];

  for (const attempt of attempts) {
    const { data, error } = attempt.secure
      ? await supabase.rpc('validate_project_code_secure', { input_code: attempt.inputCode })
      : await supabase.rpc('validate_project_code', { input_code: attempt.inputCode });

    if (!error && data?.length) {
      const project = data[0];
      return {
        projectId: project.project_id,
        contractorId: project.contractor_id,
        projectName: project.project_name,
        validatedCode: attempt.inputCode,
      };
    }

    if (error && !isRetryableProjectCodeError(error.message)) {
      throw error;
    }
  }

  return null;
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
