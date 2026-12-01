export const MAX_HISTORY_RECORD_BYTES = 256 * 1024;
export const MAX_HISTORY_MEDICINES = 100;

/** SQLCipher keys are generated locally as 32 random bytes encoded in hex. */
export function isValidHistoryKey(value: unknown): value is string {
  return typeof value === 'string' && /^[0-9a-f]{64}$/i.test(value);
}

/** Validate untrusted app state before it reaches persistent health-data storage. */
export function validateSavedReview(value: unknown): boolean {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
  const record = value as Record<string, unknown>;
  if (typeof record.id !== 'string' || !/^[A-Za-z0-9_-]{1,128}$/.test(record.id)) return false;
  if (typeof record.title !== 'string' || !record.title.trim() || record.title.length > 120) return false;
  if (typeof record.createdAt !== 'string' || !Number.isFinite(Date.parse(record.createdAt))) return false;
  if (!record.patient || typeof record.patient !== 'object' || Array.isArray(record.patient)) return false;
  if (!Array.isArray(record.medicines) || record.medicines.length > MAX_HISTORY_MEDICINES) return false;
  if (record.currentMedsText !== undefined && (typeof record.currentMedsText !== 'string' || record.currentMedsText.length > 8000)) return false;
  if (record.status !== undefined && (typeof record.status !== 'string' || record.status.length > 40)) return false;
  try {
    const serialized = JSON.stringify(record);
    return typeof serialized === 'string' && serialized.length <= MAX_HISTORY_RECORD_BYTES;
  } catch {
    return false;
  }
}
