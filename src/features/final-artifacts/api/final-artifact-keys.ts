import type { FinalArtifactTarget } from './final-artifact-api';

export const finalArtifactKeys = {
  all: ['final-artifacts'] as const,
  detail: (type: FinalArtifactTarget, id: string) =>
    [...finalArtifactKeys.all, type, id] as const,
};
