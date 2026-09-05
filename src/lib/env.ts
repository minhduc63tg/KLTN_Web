const apiBaseUrl = import.meta.env.VITE_API_BASE_URL?.trim();

if (!apiBaseUrl) {
  throw new Error(
    'Missing VITE_API_BASE_URL. Copy .env.example to .env.local and configure the NestJS API URL.',
  );
}

let normalizedApiBaseUrl: string;

try {
  const parsedUrl = new URL(apiBaseUrl);

  if (!['http:', 'https:'].includes(parsedUrl.protocol)) {
    throw new Error('Unsupported API URL protocol.');
  }

  normalizedApiBaseUrl = apiBaseUrl.replace(/\/+$/, '');
} catch (error) {
  throw new Error('VITE_API_BASE_URL must be a valid absolute HTTP(S) URL.', {
    cause: error,
  });
}

export const env = Object.freeze({
  apiBaseUrl: normalizedApiBaseUrl,
});
