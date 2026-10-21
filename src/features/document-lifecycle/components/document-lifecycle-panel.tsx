import { useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { formatDateTime, formatDateOnly } from '@/lib/formatters/date';
import { contractKeys } from '@/features/contracts/api/contract-keys';
import { appendixKeys } from '@/features/appendices/api/appendix-keys';
import { signerKeys } from '@/features/signers/api/signer-keys';
import { changeDocumentLifecycle, type DocumentKind } from '../lifecycle-api';
import { LifecycleActionDialog } from './lifecycle-action-dialog';

interface LifecycleDocument {
  id: string;
  code: string;
  status: string;
  archivedAt?: string | null;
  closedAt?: string | null;
  closureReason?: string | null;
  effectiveDate?: string | null;
  expiryDate?: string | null;
}
const descriptions: Record<string, string> = {
  DRAFT: 'Bản nháp chưa được gửi ký; chưa có hiệu lực trong quy trình quản lý.',
  PENDING_SIGNATURE:
    'Đang chờ chữ ký. Chưa được xem là hợp đồng đã ký đủ hoặc có hiệu lực.',
  PARTIALLY_SIGNED:
    'Đã có người ký, nhưng chưa ký đủ. Các chữ ký đã ghi nhận được giữ nguyên.',
  SIGNED:
    'Đã ký đủ. Hệ thống tự đối soát ngày hiệu lực; tài liệu có ngày hiệu lực trong tương lai sẽ tiếp tục chờ.',
  ACTIVE: 'Đã ký đủ và đến ngày hiệu lực theo thông tin quản lý của hồ sơ.',
  EXPIRED:
    'Đã qua ngày hết hạn của hợp đồng. Tài liệu và bằng chứng đã có vẫn được giữ để tra cứu.',
  CANCELLED:
    'Chủ sở hữu đã hủy yêu cầu ký trước khi ký đủ. Đây không phải thao tác chấm dứt hợp đồng đã có hiệu lực.',
  REJECTED:
    'Một người tham gia đã từ chối. Yêu cầu ký đã kết thúc; những người còn lại không thể ký tiếp.',
  ARCHIVED: 'Hồ sơ lưu trữ từ quy trình cũ; vẫn có thể tra cứu tài liệu.',
};
export function DocumentLifecyclePanel({
  document,
  kind,
}: {
  document: LifecycleDocument;
  kind: DocumentKind;
}) {
  const client = useQueryClient();
  const openSigning = ['PENDING_SIGNATURE', 'PARTIALLY_SIGNED'].includes(
    document.status,
  );
  const archived =
    Boolean(document.archivedAt) || document.status === 'ARCHIVED';
  const act = async (
    action: 'cancel' | 'archive' | 'unarchive',
    reason?: string,
  ) => {
    await changeDocumentLifecycle(kind, document.id, action, reason);
    await Promise.all([
      client.invalidateQueries({ queryKey: contractKeys.all }),
      client.invalidateQueries({ queryKey: appendixKeys.all }),
      client.invalidateQueries({ queryKey: signerKeys.all }),
      client.invalidateQueries({ queryKey: ['audit-logs'] }),
    ]);
    toast.success(
      action === 'cancel'
        ? 'Đã hủy yêu cầu ký.'
        : action === 'archive'
          ? 'Đã đưa hồ sơ vào lưu trữ.'
          : 'Đã đưa hồ sơ trở lại danh sách làm việc.',
    );
  };
  return (
    <Card>
      <CardHeader>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <CardTitle>Vòng đời hồ sơ</CardTitle>
          {archived ? <Badge variant="secondary">Đã lưu trữ</Badge> : null}
        </div>
        <CardDescription>
          {descriptions[document.status] ?? 'Tra cứu trạng thái hồ sơ.'}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {archived && document.status !== 'ARCHIVED' ? (
          <p className="text-muted-foreground text-sm">
            Lưu trữ không xóa tài liệu, không thay đổi hiệu lực và không thu hồi
            quyền xem của người tham gia.
          </p>
        ) : null}
        {document.closureReason ? (
          <div className="bg-muted rounded-lg p-4 text-sm">
            <p className="font-medium">Lý do kết thúc yêu cầu ký</p>
            <p className="mt-1 break-words whitespace-pre-wrap">
              {document.closureReason}
            </p>
            {document.closedAt ? (
              <p className="text-muted-foreground mt-2 text-xs">
                {formatDateTime(document.closedAt)}
              </p>
            ) : null}
          </div>
        ) : null}
        <p className="text-muted-foreground text-xs leading-5">
          Ngày nghiệp vụ tính theo giờ Việt Nam. Ngày hết hạn{' '}
          {document.expiryDate
            ? formatDateOnly(document.expiryDate)
            : 'chưa được đặt'}{' '}
          được tính hết ngày; hạn lời mời/OTP là mốc riêng.
          {kind === 'appendix'
            ? ' Phụ lục kế thừa ngày hết hạn của hợp đồng gốc.'
            : ''}{' '}
          Trạng thái quản lý này không thay thế việc đánh giá điều khoản pháp
          lý.
        </p>
        <div className="flex flex-wrap gap-2">
          {!archived && openSigning ? (
            <LifecycleActionDialog
              label="Hủy yêu cầu ký"
              title={`Hủy yêu cầu ký ${document.code}?`}
              needsReason
              destructive
              description="Ngừng toàn bộ lượt ký chưa hoàn tất của tài liệu này. Chữ ký và bằng chứng đã có không bị xóa. Không thể mở lại yêu cầu này; nếu cần sửa nội dung, hãy tạo hồ sơ mới."
              onConfirm={(reason) => act('cancel', reason)}
            />
          ) : null}
          {!archived && !openSigning ? (
            <LifecycleActionDialog
              label="Lưu trữ hồ sơ"
              title={`Lưu trữ ${document.code}?`}
              description="Hồ sơ sẽ rời danh sách làm việc mặc định. Tài liệu, chữ ký, trạng thái hiệu lực và bằng chứng blockchain được giữ nguyên. Bạn có thể khôi phục sau."
              onConfirm={() => act('archive')}
            />
          ) : null}
          {document.archivedAt ? (
            <LifecycleActionDialog
              label="Khôi phục hồ sơ"
              title={`Khôi phục ${document.code}?`}
              description="Đưa hồ sơ trở lại danh sách làm việc. Không khởi động lại yêu cầu ký đã hủy, bị từ chối hoặc hết hạn và không thay đổi tài liệu đã ký."
              onConfirm={() => act('unarchive')}
            />
          ) : null}
        </div>
      </CardContent>
    </Card>
  );
}
