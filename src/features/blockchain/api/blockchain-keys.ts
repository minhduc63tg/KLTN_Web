export const blockchainKeys = {
  all: ['blockchain'] as const,
  verifications: () => [...blockchainKeys.all, 'verification'] as const,
  contractVersionVerification: (contractVersionId: string) =>
    [
      ...blockchainKeys.verifications(),
      'contract-version',
      contractVersionId,
    ] as const,
  appendixVerification: (appendixId: string) =>
    [...blockchainKeys.verifications(), 'appendix', appendixId] as const,
};
