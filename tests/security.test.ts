import { describe, expect, it } from 'vitest';
import { isValidHistoryKey, validateSavedReview, MAX_HISTORY_RECORD_BYTES, MAX_HISTORY_MEDICINES } from '../services/security';

const validReview = () => ({
  id: 'review_123',
  title: 'Prescription review',
  createdAt: '2026-11-30T10:00:00.000Z',
  patient: { name: 'Test Patient' },
  medicines: [{ name: 'Example' }],
});

describe('local history security validation', () => {
  it('accepts only a 32-byte hex SQLCipher key', () => {
    expect(isValidHistoryKey('a'.repeat(64))).toBe(true);
    expect(isValidHistoryKey('g'.repeat(64))).toBe(false);
    expect(isValidHistoryKey('a'.repeat(63))).toBe(false);
    expect(isValidHistoryKey(null)).toBe(false);
  });

  it('accepts a bounded, well-formed review', () => {
    expect(validateSavedReview(validReview())).toBe(true);
  });

  it('rejects unsafe identifiers and oversized titles', () => {
    expect(validateSavedReview({ ...validReview(), id: '../history' })).toBe(false);
    expect(validateSavedReview({ ...validReview(), title: 'x'.repeat(121) })).toBe(false);
  });

  it('rejects invalid dates and malformed record shapes', () => {
    expect(validateSavedReview({ ...validReview(), createdAt: 'not-a-date' })).toBe(false);
    expect(validateSavedReview({ ...validReview(), medicines: 'not-an-array' })).toBe(false);
    expect(validateSavedReview(null)).toBe(false);
  });

  it('limits medicine count and serialized payload size', () => {
    expect(validateSavedReview({ ...validReview(), medicines: Array(MAX_HISTORY_MEDICINES + 1).fill({}) })).toBe(false);
    expect(validateSavedReview({ ...validReview(), patient: { notes: 'x'.repeat(MAX_HISTORY_RECORD_BYTES) } })).toBe(false);
  });
});
