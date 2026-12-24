import { describe, expect, it } from 'vitest';
import {
  hyphenateProjectCode,
  isValidProjectCode,
  normalizeProjectCode,
} from './projectCode';
import { validateProjectCode } from './security';

describe('project code formats', () => {
  it.each(['ABC123', 'abc123', 'ABC-123', 'abc-123', '  AbC-123  '])(
    'accepts supported code %s',
    (code) => {
      expect(isValidProjectCode(code)).toBe(true);
      expect(validateProjectCode(code)).toBe(true);
    },
  );

  it.each(['', 'ABC12', 'ABC1234', 'ABC-12', 'ABC-1234', 'ABC--123', 'ABC 123', 'ABC_123', 'אבג123'])(
    'rejects invalid code %s',
    (code) => {
      expect(isValidProjectCode(code)).toBe(false);
      expect(validateProjectCode(code)).toBe(false);
    },
  );

  it('normalizes case and the legacy hyphen consistently', () => {
    expect(normalizeProjectCode('abc123')).toBe('ABC123');
    expect(normalizeProjectCode('abc-123')).toBe('ABC123');
    expect(hyphenateProjectCode('abc123')).toBe('ABC-123');
    expect(hyphenateProjectCode('abc-123')).toBe('ABC-123');
  });
});
