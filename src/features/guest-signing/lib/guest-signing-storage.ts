import type { GuestSigningAuthorization } from '../types/guest-signing';

const guestSigningStorageKey = 'contracthub.guest-signing.authorization';

function isSigningDocument(value: unknown): boolean {
  if (!value || typeof value !== 'object') return false;
  const document = value as Record<string, unknown>;
  return (
    (document.type === 'CONTRACT' || document.type === 'APPENDIX') &&
    typeof document.id === 'string' &&
    typeof document.contractId === 'string' &&
    typeof document.contractCode === 'string' &&
    typeof document.contractTitle === 'string' &&
    typeof document.code === 'string' &&
    typeof document.title === 'string' &&
    typeof document.fileHash === 'string'
  );
}

function isGuestSigningAuthorization(
  value: unknown,
): value is GuestSigningAuthorization {
  if (!value || typeof value !== 'object') return false;
  const candidate = value as Record<string, unknown>;

  return (
    typeof candidate.guestSigningToken === 'string' &&
    candidate.guestSigningToken.length > 0 &&
    typeof candidate.expiresAt === 'string' &&
    typeof candidate.signerId === 'string' &&
    candidate.signerId.length > 0 &&
    typeof candidate.contractId === 'string' &&
    candidate.contractId.length > 0 &&
    ((typeof candidate.appendixId === 'string' &&
      candidate.appendixId.length > 0) ||
      candidate.appendixId === null) &&
    isSigningDocument(candidate.document)
  );
}

function clear(): void {
  if (typeof window === 'undefined') return;
  try {
    window.sessionStorage.removeItem(guestSigningStorageKey);
  } catch {
    // The in-memory flow remains usable when browser storage is unavailable.
  }
}

function read(): GuestSigningAuthorization | null {
  if (typeof window === 'undefined') return null;

  try {
    const serialized = window.sessionStorage.getItem(guestSigningStorageKey);
    if (!serialized) return null;

    const authorization: unknown = JSON.parse(serialized);
    const expiresAt = isGuestSigningAuthorization(authorization)
      ? Date.parse(authorization.expiresAt)
      : Number.NaN;
    if (
      !isGuestSigningAuthorization(authorization) ||
      !Number.isFinite(expiresAt) ||
      expiresAt <= Date.now()
    ) {
      clear();
      return null;
    }

    return authorization;
  } catch {
    clear();
    return null;
  }
}

function write(authorization: GuestSigningAuthorization): void {
  if (typeof window === 'undefined') return;
  try {
    window.sessionStorage.setItem(
      guestSigningStorageKey,
      JSON.stringify(authorization),
    );
  } catch {
    // React state still holds the short-lived token for the current page view.
  }
}

export const guestSigningStorage = Object.freeze({ read, write, clear });
