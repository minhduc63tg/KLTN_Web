import type {
  AnchorBatchResponse,
  VerificationResult,
} from '../types/blockchain';

export function getAnchorActionState(
  anchor: AnchorBatchResponse | null,
  verification: VerificationResult | null,
  stateUnknown: boolean,
  policyDisabledReason?: string,
) {
  const isHistoricalDeployment = anchor?.isCurrentDeployment === false;
  const localResetDetected =
    anchor?.status === 'SUBMITTED' &&
    anchor.chainId === '31337' &&
    (anchor.reorgCount ?? 0) > 0 &&
    (anchor.missingChecks ?? 0) >= 3;
  const canRecoverMissingAnchor =
    !isHistoricalDeployment &&
    (localResetDetected ||
      (anchor?.status === 'CONFIRMED' &&
        anchor.chainId === '31337' &&
        !isHistoricalDeployment &&
        verification?.anchorBatchId === anchor.id &&
        verification.blockchainStatus === 'TRANSACTION_NOT_FOUND'));
  let disabledReason = policyDisabledReason;
  if (!disabledReason) {
    if (stateUnknown)
      disabledReason =
        'Đang kiểm tra hoặc chưa tải được trạng thái ghi nhận. Hãy tải lại trước khi gửi giao dịch.';
    else if (anchor && !isHistoricalDeployment && !canRecoverMissingAnchor) {
      if (anchor.status === 'CONFIRMED')
        disabledReason = 'Tài liệu này đã được ghi nhận trên blockchain.';
      else if (anchor.status === 'PENDING' || anchor.status === 'SUBMITTED')
        disabledReason = 'Giao dịch blockchain đang được xử lý.';
    }
  }
  return { isHistoricalDeployment, canRecoverMissingAnchor, disabledReason };
}
