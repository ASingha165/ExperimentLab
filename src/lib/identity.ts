const STORAGE_KEY = 'experimentlab_anon_id';

/**
 * Generates a privacy-conscious anonymous identifier with no PII.
 */
function generateAnonymousId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `exp_anon_${crypto.randomUUID()}`;
  }
  const randomPart = `${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
  return `exp_anon_${randomPart}`;
}

/**
 * Returns the persisted anonymous user ID from localStorage, creating one if absent.
 * Guarantees the same identifier is used across flag evaluation, exposure, and conversion events.
 */
export function getOrCreateAnonymousId(storage: Storage | undefined = typeof window !== 'undefined' ? window.localStorage : undefined): string {
  if (!storage) {
    return generateAnonymousId();
  }

  try {
    const existing = storage.getItem(STORAGE_KEY);
    if (existing && existing.trim().length > 0) {
      return existing;
    }
    const created = generateAnonymousId();
    storage.setItem(STORAGE_KEY, created);
    return created;
  } catch {
    return generateAnonymousId();
  }
}

/**
 * Masks an anonymous ID for display in the UI while preserving traceability.
 */
export function formatAnonymousId(identity: string): string {
  if (identity.length <= 18) return identity;
  return `${identity.slice(0, 14)}…${identity.slice(-4)}`;
}
