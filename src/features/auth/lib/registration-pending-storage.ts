export interface RegistrationPending {
  email: string;
  expiresAt: string | null;
  resendAvailableAt: string | null;
}

const registrationPendingStorageKey = 'contracthub.auth.registration-pending';

function isRegistrationPending(value: unknown): value is RegistrationPending {
  if (!value || typeof value !== 'object') return false;
  const candidate = value as Record<string, unknown>;

  return (
    typeof candidate.email === 'string' &&
    candidate.email.length > 0 &&
    (candidate.expiresAt === null ||
      (typeof candidate.expiresAt === 'string' &&
        Number.isFinite(Date.parse(candidate.expiresAt)))) &&
    (candidate.resendAvailableAt === null ||
      (typeof candidate.resendAvailableAt === 'string' &&
        Number.isFinite(Date.parse(candidate.resendAvailableAt))))
  );
}

function clear(): void {
  if (typeof window === 'undefined') return;

  try {
    window.sessionStorage.removeItem(registrationPendingStorageKey);
  } catch {
    // The verification page can continue with query parameters.
  }
}

function read(): RegistrationPending | null {
  if (typeof window === 'undefined') return null;

  try {
    const serialized = window.sessionStorage.getItem(
      registrationPendingStorageKey,
    );
    if (!serialized) return null;

    const pending: unknown = JSON.parse(serialized);
    if (!isRegistrationPending(pending)) {
      clear();
      return null;
    }

    return pending;
  } catch {
    clear();
    return null;
  }
}

function write(pending: RegistrationPending): void {
  if (typeof window === 'undefined') return;

  try {
    window.sessionStorage.setItem(
      registrationPendingStorageKey,
      JSON.stringify(pending),
    );
  } catch {
    // The verification page can continue with query parameters.
  }
}

export const registrationPendingStorage = Object.freeze({ read, write, clear });
