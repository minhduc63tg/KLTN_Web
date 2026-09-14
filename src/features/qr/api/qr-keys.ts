export const qrKeys = {
  all: ['qr-verification'] as const,
  publicVerification: (code: string) =>
    [...qrKeys.all, 'public', code] as const,
};
