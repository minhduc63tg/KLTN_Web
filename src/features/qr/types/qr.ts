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
}

export interface PublicVerificationResponse extends VerificationDisplayResult {
  contractCode: string;
  documentCode: string;
  title: string;
  versionNumber: number | null;
  checks: VerificationChecks;
}
