export const qrKeys = {
  all: ['qr-verification'] as const,
  publication: (targetType: string, id: string) =>
    [...qrKeys.all, 'owner', targetType, id] as const,
  publicVerification: (code: string) =>
    [...qrKeys.all, 'public', code] as const,
};
