const TOKEN_STORAGE_KEY = 'contracthub.auth.tokens';

export interface TokenPair {
  accessToken: string;
  refreshToken: string;
  accessTokenExpiresAt: string;
  refreshTokenExpiresAt: string;
}

function isTokenPair(value: unknown): value is TokenPair {
  if (!value || typeof value !== 'object') {
    return false;
  }

  const candidate = value as Record<string, unknown>;

  return (
    typeof candidate.accessToken === 'string' &&
    candidate.accessToken.length > 0 &&
    typeof candidate.refreshToken === 'string' &&
    candidate.refreshToken.length > 0 &&
    typeof candidate.accessTokenExpiresAt === 'string' &&
    Number.isFinite(Date.parse(candidate.accessTokenExpiresAt)) &&
    typeof candidate.refreshTokenExpiresAt === 'string' &&
    Number.isFinite(Date.parse(candidate.refreshTokenExpiresAt))
  );
}

function removeStoredTokens(): void {
  try {
    window.localStorage.removeItem(TOKEN_STORAGE_KEY);
  } catch {
    // Clearing an unavailable storage area is already effectively complete.
  }
}

function read(): TokenPair | null {
  if (typeof window === 'undefined') {
    return null;
  }

  try {
    const serializedTokens = window.localStorage.getItem(TOKEN_STORAGE_KEY);

    if (!serializedTokens) {
      return null;
    }

    const tokens: unknown = JSON.parse(serializedTokens);

    if (!isTokenPair(tokens)) {
      removeStoredTokens();
      return null;
    }

    if (Date.parse(tokens.refreshTokenExpiresAt) <= Date.now()) {
      removeStoredTokens();
      return null;
    }

    return tokens;
  } catch {
    removeStoredTokens();
    return null;
  }
}

function write(tokens: TokenPair): void {
  if (typeof window === 'undefined') {
    return;
  }

  window.localStorage.setItem(TOKEN_STORAGE_KEY, JSON.stringify(tokens));
}

function clear(): void {
  if (typeof window === 'undefined') {
    return;
  }

  removeStoredTokens();
}

export const tokenStorage = Object.freeze({
  read,
  write,
  clear,
});
