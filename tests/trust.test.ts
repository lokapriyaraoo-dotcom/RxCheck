import { describe, expect, it } from 'vitest';
import { assessTrustReadiness, createTrustReview, trustStatusLabel } from '../services/trust';

const complete = {
  reviewerName: 'A. Pharmacist', role: 'Registered pharmacist', registrationId: 'REG-123',
  institution: 'Community Pharmacy', notes: '', checkedOriginalPrescription: true,
  checkedOcrFields: true, checkedMedicineSources: true
};

describe('RxCheck trust review', () => {
  it('does not allow sign-off when required checks are missing', () => {
    const result = assessTrustReadiness({ ...complete, checkedOcrFields: false });
    expect(result.canRecord).toBe(false);
    expect(result.missing).toContain('OCR field verification');
    expect(() => createTrustReview({ ...complete, checkedOcrFields: false })).toThrow();
  });
  it('records a complete local attestation without claiming identity verification', () => {
    const record = createTrustReview(complete, '2026-12-04T00:00:00.000Z');
    expect(record.reviewedAt).toBe('2026-12-04T00:00:00.000Z');
    expect(trustStatusLabel(record)).toContain('not independently verified');
  });
  it('normalises reviewer fields', () => {
    const record = createTrustReview({ ...complete, reviewerName: '  A. Pharmacist  ' }, '2026-12-04T00:00:00.000Z');
    expect(record.reviewerName).toBe('A. Pharmacist');
  });
});
