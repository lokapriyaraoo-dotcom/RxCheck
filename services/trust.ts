export type TrustReview = {
  reviewerName: string;
  role: string;
  registrationId: string;
  institution: string;
  checkedOriginalPrescription: boolean;
  checkedOcrFields: boolean;
  checkedMedicineSources: boolean;
  notes: string;
  reviewedAt: string;
};

export type TrustReadiness = {
  canRecord: boolean;
  missing: string[];
};

export function assessTrustReadiness(review: Omit<TrustReview, 'reviewedAt'>): TrustReadiness {
  const missing: string[] = [];
  if (!review.reviewerName.trim()) missing.push('Reviewer name');
  if (!review.role.trim()) missing.push('Professional role');
  if (!review.registrationId.trim()) missing.push('Registration / licence number');
  if (!review.checkedOriginalPrescription) missing.push('Original prescription review');
  if (!review.checkedOcrFields) missing.push('OCR field verification');
  if (!review.checkedMedicineSources) missing.push('Medicine source review');
  return { canRecord: missing.length === 0, missing };
}

export function createTrustReview(
  review: Omit<TrustReview, 'reviewedAt'>,
  reviewedAt = new Date().toISOString()
): TrustReview {
  const readiness = assessTrustReadiness(review);
  if (!readiness.canRecord) {
    throw new Error('Complete all required identity and review fields before recording sign-off.');
  }
  return { ...review, reviewerName: review.reviewerName.trim(), role: review.role.trim(),
    registrationId: review.registrationId.trim(), institution: review.institution.trim(),
    notes: review.notes.trim(), reviewedAt };
}

export function trustStatusLabel(review: TrustReview | null): string {
  return review ? 'Locally recorded — credentials not independently verified' : 'Not reviewed';
}
