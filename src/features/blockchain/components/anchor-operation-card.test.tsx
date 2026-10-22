import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import type { AnchorOperation } from '../api/anchor-operations-api';
import { AnchorOperationCard } from './anchor-operation-card';
const operation: AnchorOperation = {
  documentLabel: 'CTR-001 · Phiên bản 1',
  needsAttention: true,
  canCheck: true,
  canRebroadcast: false,
  batch: {
    targetType: 'CONTRACT_VERSION',
    contractVersionId: 'version',
    appendixId: null,
    finalArtifactId: null,
    strategy: 'INDIVIDUAL',
    itemCount: 2,
    gasUsed: null,
    blockNumber: null,
    blockHash: null,
    contractAddress: null,
    deploymentId: null,
    executorAddress: null,
    onChainBatchId: null,
    errorMessage: null,
    broadcastAt: null,
    submittedAt: null,
    lastCheckedAt: null,
    nextCheckAt: null,
    confirmedAt: null,
    id: 'batch',
    status: 'SUBMITTED',
    txHash: '0x1234',
    merkleRoot: '0xabcd',
    createdAt: '2026-10-21T00:00:00Z',
    networkKey: 'local',
    chainId: '31337',
    observedConfirmations: 0,
    requiredConfirmations: 1,
    walletNonce: '3',
    reconciliationAttempts: 5,
    failureCode: 'ANCHOR_TRANSACTION_MISSING',
    transactionHistory: [],
    missingChecks: 1,
  },
};
function render(value = operation) {
  return renderToStaticMarkup(
    <AnchorOperationCard
      operation={value}
      busy={false}
      maxRebroadcastAttempts={3}
      onAction={() => undefined}
    />,
  );
}
describe('anchor operations card', () => {
  it('does not present an unidentified legacy confirmation as confirmation on the current node', () => {
    const markup = render({
      ...operation,
      canCheck: false,
      canRebroadcast: false,
      batch: {
        ...operation.batch,
        status: 'CONFIRMED',
        chainId: null,
        chainInstanceId: null,
        isCurrentDeployment: false,
      },
    });
    expect(markup).toContain('Xác nhận lưu trong lịch sử');
    expect(markup).toContain('Chưa xác định mạng/lần chạy');
    expect(markup).toContain('không xác nhận bằng chứng trên node hiện tại');
    expect(markup).not.toContain('Gửi lại cùng giao dịch');
  });
  it('distinguishes missing evidence from confirmed failure and labels checking as non-broadcast', () => {
    const markup = render();
    expect(markup).toContain('chưa kết luận giao dịch thất bại');
    expect(markup).toContain('Kiểm tra lại (không gửi giao dịch)');
    expect(markup).not.toContain('Gửi lại cùng giao dịch');
  });
  it('only offers same-hash rebroadcast when the backend permits it', () => {
    expect(render({ ...operation, canRebroadcast: true })).toContain(
      'Gửi lại cùng giao dịch',
    );
  });
  it('shows old and replacement hashes in technical history', () => {
    const markup = render({
      ...operation,
      batch: {
        ...operation.batch,
        transactionHistory: [
          {
            kind: 'REPLACED',
            txHash: '0xOLD',
            replacementTxHash: '0xNEW',
            at: '2026-10-21T00:00:00Z',
          },
        ],
      },
    });
    expect(markup).toContain('0xOLD');
    expect(markup).toContain('0xNEW');
    expect(markup).not.toContain('Đánh dấu đã xác nhận');
  });
});
