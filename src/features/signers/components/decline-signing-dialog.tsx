import { LifecycleActionDialog } from '@/features/document-lifecycle/components/lifecycle-action-dialog';
export function DeclineSigningDialog({
  documentLabel,
  onDecline,
  disabled = false,
}: {
  documentLabel: string;
  onDecline: (reason: string) => Promise<void>;
  disabled?: boolean;
}) {
  return (
    <LifecycleActionDialog
      label="Từ chối ký"
      title={`Từ chối ký ${documentLabel}?`}
      needsReason
      destructive
      disabled={disabled}
      description="Yêu cầu ký tài liệu này sẽ kết thúc cho tất cả người tham gia. Lý do được chia sẻ với chủ sở hữu. Chữ ký và bằng chứng đã có được giữ nguyên; bạn không thể đổi lại quyết định trong yêu cầu này."
      onConfirm={(reason) => onDecline(reason ?? '')}
    />
  );
}
