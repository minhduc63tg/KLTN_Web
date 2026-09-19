import axios, {
  AxiosHeaders,
  type AxiosError,
  type InternalAxiosRequestConfig,
} from 'axios';

import { env } from '@/lib/env';

import { normalizeApiError } from './api-error';
import { tokenStorage, type TokenPair } from './token-storage';

export const AUTH_SESSION_EXPIRED_EVENT = 'contracthub:auth-session-expired';

interface RefreshResponse extends TokenPair {
  tokenType: 'Bearer';
}

interface RetriableRequestConfig extends InternalAxiosRequestConfig {
  hasRetriedAfterRefresh?: boolean;
}

const publicAuthPaths = new Set([
  '/auth/login',
  '/auth/register',
  '/auth/refresh',
]);

const refreshClient = axios.create({
  baseURL: env.apiBaseUrl,
  headers: {
    Accept: 'application/json',
    'Content-Type': 'application/json',
  },
  timeout: 15_000,
});

export const apiClient = axios.create({
  baseURL: env.apiBaseUrl,
  headers: {
    Accept: 'application/json',
  },
  timeout: 15_000,
});

export const unauthenticatedApiClient = axios.create({
  baseURL: env.apiBaseUrl,
  headers: {
    Accept: 'application/json',
    'Content-Type': 'application/json',
  },
  timeout: 15_000,
});

function removeJsonContentTypeForFormData(
  config: InternalAxiosRequestConfig,
): InternalAxiosRequestConfig {
  if (typeof FormData !== 'undefined' && config.data instanceof FormData) {
    config.headers = AxiosHeaders.from(config.headers);
    config.headers.delete('Content-Type');
  }

  return config;
}

let refreshRequest: Promise<TokenPair> | null = null;

function notifySessionExpired(): void {
  tokenStorage.clear();

  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event(AUTH_SESSION_EXPIRED_EVENT));
  }
}

function refreshTokens(): Promise<TokenPair> {
  if (refreshRequest) {
    return refreshRequest;
  }

  const currentTokens = tokenStorage.read();

  if (!currentTokens) {
    notifySessionExpired();
    return Promise.reject(
      normalizeApiError(new Error('No refresh token is available.')),
    );
  }

  refreshRequest = refreshClient
    .post<RefreshResponse>('/auth/refresh', {
      refreshToken: currentTokens.refreshToken,
    })
    .then(({ data }) => {
      const nextTokens: TokenPair = {
        accessToken: data.accessToken,
        refreshToken: data.refreshToken,
        accessTokenExpiresAt: data.accessTokenExpiresAt,
        refreshTokenExpiresAt: data.refreshTokenExpiresAt,
      };

      tokenStorage.write(nextTokens);
      return nextTokens;
    })
    .catch((error: unknown) => {
      notifySessionExpired();
      throw normalizeApiError(error);
    })
    .finally(() => {
      refreshRequest = null;
    });

  return refreshRequest;
}

function isPublicAuthRequest(config: InternalAxiosRequestConfig): boolean {
  const requestPath = config.url?.split('?')[0];
  return requestPath ? publicAuthPaths.has(requestPath) : false;
}

apiClient.interceptors.request.use((config) => {
  const accessToken = tokenStorage.read()?.accessToken;

  if (accessToken) {
    config.headers = AxiosHeaders.from(config.headers);
    config.headers.set('Authorization', `Bearer ${accessToken}`);
  }

  return removeJsonContentTypeForFormData(config);
});

unauthenticatedApiClient.interceptors.request.use(
  removeJsonContentTypeForFormData,
);

apiClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const config = error.config as RetriableRequestConfig | undefined;
    const shouldRefresh =
      error.response?.status === 401 &&
      config !== undefined &&
      !config.hasRetriedAfterRefresh &&
      !isPublicAuthRequest(config);

    if (!shouldRefresh) {
      return Promise.reject(normalizeApiError(error));
    }

    config.hasRetriedAfterRefresh = true;

    try {
      const tokens = await refreshTokens();
      config.headers = AxiosHeaders.from(config.headers);
      config.headers.set('Authorization', `Bearer ${tokens.accessToken}`);
      return await apiClient(config);
    } catch (refreshError) {
      return Promise.reject(normalizeApiError(refreshError));
    }
  },
);

unauthenticatedApiClient.interceptors.response.use(
  (response) => response,
  (error: unknown) => Promise.reject(normalizeApiError(error)),
);
