import type {
  VerificationTargetType,
  VerificationChecks,
  VerificationDisplayResult,
} from '@/features/blockchain/types/blockchain';

export interface IssuePublicVerificationResponse {
  targetType: VerificationTargetType;
  verificationCode: string;
  verificationPath: string;
  issuedAt: string;
  revision: number;
}

export interface QrPublication {
  targetType: VerificationTargetType;
  status: 'NOT_ISSUED' | 'ACTIVE' | 'REVOKED';
  revision: number | null;
  issuedAt: string | null;
  revokedAt: string | null;
  verificationCode: string | null;
  verificationPath: string | null;
  legacyLinkActive: boolean;
}

export interface PublicVerificationResponse extends VerificationDisplayResult {
  contractCode: string;
  documentCode: string;
  title: string;
  versionNumber: number | null;
  checks: VerificationChecks;
}
