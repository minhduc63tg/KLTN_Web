import type {
  IssuePublicVerificationResponse,
  QrPublication,
} from '../types/qr';

export function toQrCardResult(
  publication: QrPublication,
): IssuePublicVerificationResponse | null {
  if (
    publication.status !== 'ACTIVE' ||
    !publication.verificationCode ||
    !publication.verificationPath ||
    !publication.issuedAt ||
    publication.revision === null
  )
    return null;
  return {
    targetType: publication.targetType,
    verificationCode: publication.verificationCode,
    verificationPath: publication.verificationPath,
    issuedAt: publication.issuedAt,
    revision: publication.revision,
  };
}
