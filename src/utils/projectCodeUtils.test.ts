import { beforeEach, describe, expect, it, vi } from 'vitest';

const { fromMock, rpcMock, maybeSingleMock, eqMock, selectMock } = vi.hoisted(() => ({
  fromMock: vi.fn(),
  rpcMock: vi.fn(),
  maybeSingleMock: vi.fn(),
  eqMock: vi.fn(),
  selectMock: vi.fn(),
}));

vi.mock('@/integrations/supabase/client', () => ({
  supabase: {
    from: fromMock,
    rpc: rpcMock,
  },
}));

import { generateUniqueProjectCode, validateProjectCodeOnServer } from './projectCodeUtils';

const projectRow = {
  project_id: 'project-1',
  contractor_id: 'contractor-1',
  project_name: 'Test Project',
};

describe('project code generation and server compatibility', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    maybeSingleMock.mockResolvedValue({ data: null, error: null });
    eqMock.mockReturnValue({ maybeSingle: maybeSingleMock });
    selectMock.mockReturnValue({ eq: eqMock });
    fromMock.mockReturnValue({ select: selectMock });
  });

  it('generates six uppercase alphanumeric characters', async () => {
    const randomSpy = vi.spyOn(Math, 'random').mockReturnValue(0);
    try {
      const code = await generateUniqueProjectCode();
      expect(code).toBe('AAAAAA');
      expect(code).toMatch(/^[A-Z0-9]{6}$/);
    } finally {
      randomSpy.mockRestore();
    }
  });

  it('validates a generated compact code through the compatible RPC', async () => {
    rpcMock.mockResolvedValueOnce({ data: [projectRow], error: null });

    const result = await validateProjectCodeOnServer('abc123');

    expect(result).toEqual({
      projectId: 'project-1',
      contractorId: 'contractor-1',
      projectName: 'Test Project',
      validatedCode: 'ABC123',
    });
    expect(rpcMock).toHaveBeenCalledWith('validate_project_code', { input_code: 'ABC123' });
  });

  it('validates an existing hyphenated code through the secure RPC', async () => {
    rpcMock.mockResolvedValueOnce({ data: [projectRow], error: null });

    const result = await validateProjectCodeOnServer('abc-123');

    expect(result?.validatedCode).toBe('ABC-123');
    expect(rpcMock).toHaveBeenCalledWith('validate_project_code_secure', { input_code: 'ABC-123' });
  });

  it('finds a legacy hyphenated row when the tenant enters its compact form', async () => {
    rpcMock
      .mockResolvedValueOnce({ data: null, error: { message: 'Invalid, inactive, or expired project code' } })
      .mockResolvedValueOnce({ data: [projectRow], error: null });

    const result = await validateProjectCodeOnServer('ABC123');

    expect(result?.validatedCode).toBe('ABC-123');
    expect(rpcMock).toHaveBeenNthCalledWith(1, 'validate_project_code', { input_code: 'ABC123' });
    expect(rpcMock).toHaveBeenNthCalledWith(2, 'validate_project_code_secure', { input_code: 'ABC-123' });
  });

  it('finds a compact row when the tenant enters its hyphenated form', async () => {
    rpcMock
      .mockResolvedValueOnce({ data: null, error: { message: 'Invalid, inactive, or expired project code' } })
      .mockResolvedValueOnce({ data: [projectRow], error: null });

    const result = await validateProjectCodeOnServer('ABC-123');

    expect(result?.validatedCode).toBe('ABC123');
    expect(rpcMock).toHaveBeenNthCalledWith(1, 'validate_project_code_secure', { input_code: 'ABC-123' });
    expect(rpcMock).toHaveBeenNthCalledWith(2, 'validate_project_code', { input_code: 'ABC123' });
  });

  it('does not call the server for invalid input', async () => {
    await expect(validateProjectCodeOnServer('ABC--123')).resolves.toBeNull();
    expect(rpcMock).not.toHaveBeenCalled();
  });
});
