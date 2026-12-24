export const PROJECT_CODE_LENGTH = 6;
export const PROJECT_CODE_CHARACTERS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

const COMPACT_PROJECT_CODE = /^[A-Z0-9]{6}$/;
const HYPHENATED_PROJECT_CODE = /^[A-Z0-9]{3}-[A-Z0-9]{3}$/;

/** Accepts both the current six-character format and the legacy XXX-XXX format. */
export const isValidProjectCode = (code: string): boolean => {
  const normalized = code.trim().toUpperCase();
  return COMPACT_PROJECT_CODE.test(normalized) || HYPHENATED_PROJECT_CODE.test(normalized);
};

/** Returns the canonical six-character representation for a valid legacy code. */
export const normalizeProjectCode = (code: string): string => {
  const normalized = code.trim().toUpperCase();
  return HYPHENATED_PROJECT_CODE.test(normalized)
    ? normalized.replace('-', '')
    : normalized;
};

/** Returns the legacy XXX-XXX representation for compatibility with older rows/RPCs. */
export const hyphenateProjectCode = (code: string): string => {
  const normalized = normalizeProjectCode(code);
  return COMPACT_PROJECT_CODE.test(normalized)
    ? `${normalized.slice(0, 3)}-${normalized.slice(3)}`
    : normalized;
};
