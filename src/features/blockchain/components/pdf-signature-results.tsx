import {
  CheckCircle2,
  CircleDashed,
  CircleX,
  FileSignature,
} from 'lucide-react';

import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { formatDateTime } from '@/lib/formatters/date';
import { cn } from '@/lib/utils';

import type {
  PdfSignatureCheck,
  PdfSignatureVerification,
} from '../types/blockchain';

/** Per-signature PAdES report for an uploaded PDF. */
export function PdfSignatureResults({
  report,
}: {
  report: PdfSignatureVerification;
}) {
  const allValid =
    report.parsable &&
    report.signatureCount > 0 &&
    report.allSignaturesValid &&
    !report.modifiedAfterLastSignature;

  return (
    <section aria-label="Chữ ký số trong PDF" className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-sm font-semibold">Chữ ký số trong PDF</h3>
          <p className="text-muted-foreground mt-1 text-xs leading-5">
            Chữ ký số dùng chứng thư do CA nội bộ cấp, được đọc trực tiếp từ
            file bạn tải lên.
          </p>
        </div>
        {report.parsable && report.signatureCount > 0 ? (
          <Badge variant={allValid ? 'success' : 'destructive'}>
            {report.signatureCount} chữ ký · {allValid ? 'Hợp lệ' : 'Có vấn đề'}
          </Badge>
        ) : null}
      </div>

      {report.trustAnchorAvailable === false ? (
        <Alert className="border-warning/30 bg-warning-soft/40">
          <AlertTitle>Máy chủ chưa nạp chứng thư gốc CA nội bộ</AlertTitle>
          <AlertDescription>
            Đây là lỗi cấu hình máy chủ, không phải lỗi của file: chưa có thư
            mục PKI (npm run pki:init / PKI_DIR) nên không xác nhận được người
            ký. Tính toàn vẹn của nội dung đã ký vẫn được kiểm tra bên dưới.
          </AlertDescription>
        </Alert>
      ) : null}

      {!report.parsable ? (
        <Alert className="border-destructive/25 bg-destructive/5">
          <AlertTitle>Không đọc được cấu trúc PDF</AlertTitle>
          <AlertDescription>
            File có thể đã bị hỏng hoặc chỉnh sửa nên không kiểm tra được chữ ký
            số.
          </AlertDescription>
        </Alert>
      ) : report.signatureCount === 0 ? (
        <p className="text-muted-foreground bg-surface-subtle/70 rounded-xl border p-4 text-xs leading-5">
          File không chứa chữ ký số. PDF bằng chứng kiểu cũ (ảnh chữ ký và trang
          bằng chứng) không có chữ ký số; chỉ đối chiếu hash và blockchain.
        </p>
      ) : null}

      {report.modifiedAfterLastSignature && report.signatureCount > 0 ? (
        <Alert className="border-destructive/25 bg-destructive/5">
          <AlertTitle>Có thay đổi sau chữ ký cuối cùng</AlertTitle>
          <AlertDescription>
            File có dữ liệu được ghi thêm sau khi người cuối cùng ký. Các phần
            đã ký có thể còn nguyên, nhưng bản bạn đang giữ không phải bản đã ký
            hoàn chỉnh.
          </AlertDescription>
        </Alert>
      ) : null}

      <div className="grid gap-3">
        {report.signatures.map((signature, index) => (
          <SignatureItem
            index={index}
            isLast={index === report.signatures.length - 1}
            key={`${signature.fieldName ?? 'signature'}-${index}`}
            signature={signature}
          />
        ))}
      </div>
    </section>
  );
}

function SignatureItem({
  index,
  isLast,
  signature,
}: {
  index: number;
  isLast: boolean;
  signature: PdfSignatureCheck;
}) {
  const name =
    signature.signerName ??
    /CN=([^,]+)/.exec(signature.certificateSubject ?? '')?.[1] ??
    `Chữ ký ${index + 1}`;
  const valid = signature.integrityValid && signature.chainTrusted;

  return (
    <div className="bg-surface-subtle/70 border-border/60 space-y-3 rounded-xl border p-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="flex min-w-0 items-start gap-2">
          <FileSignature
            aria-hidden="true"
            className={cn(
              'mt-0.5 size-5 shrink-0',
              valid ? 'text-success' : 'text-destructive',
            )}
          />
          <div className="min-w-0">
            <p className="text-sm font-semibold">
              Chữ ký {index + 1}: {name}
            </p>
            {signature.certificateSubject ? (
              <p className="text-muted-foreground text-xs break-all">
                {signature.certificateSubject}
              </p>
            ) : null}
          </div>
        </div>
        <Badge variant={valid ? 'success' : 'destructive'}>
          {valid ? 'Hợp lệ' : 'Không hợp lệ'}
        </Badge>
      </div>

      <div className="grid gap-2 sm:grid-cols-2">
        <SignatureFact
          label="Nội dung đã ký còn nguyên vẹn"
          value={signature.integrityValid}
        />
        <SignatureFact
          label="Chứng thư do CA nội bộ cấp, được tin cậy"
          value={signature.integrityValid ? signature.chainTrusted : null}
        />
        <SignatureFact
          label={
            signature.timestampValid === null
              ? 'Không có dấu thời gian'
              : 'Dấu thời gian RFC 3161 hợp lệ'
          }
          value={signature.timestampValid}
        />
      </div>

      <dl className="text-muted-foreground grid gap-1 text-xs leading-5">
        {signature.timestampTime ? (
          <div>
            <dt className="inline font-medium">
              Thời điểm theo dấu thời gian:{' '}
            </dt>
            <dd className="inline">
              {formatDateTime(signature.timestampTime)}
            </dd>
          </div>
        ) : null}
        {signature.claimedSigningTime ? (
          <div>
            <dt className="inline font-medium">Thời điểm ghi trong chữ ký: </dt>
            <dd className="inline">
              {formatDateTime(signature.claimedSigningTime)}
            </dd>
          </div>
        ) : null}
        {signature.certificateSerial ? (
          <div>
            <dt className="inline font-medium">Số chứng thư: </dt>
            <dd className="inline font-mono break-all">
              {signature.certificateSerial}
            </dd>
          </div>
        ) : null}
        <div>
          <dt className="inline font-medium">Phạm vi: </dt>
          <dd className="inline">
            {signature.coversWholeDocument
              ? 'toàn bộ file'
              : isLast
                ? 'không phủ phần cuối file (có dữ liệu thêm sau chữ ký)'
                : 'bản tài liệu tại thời điểm ký; các chữ ký sau được nối thêm'}
          </dd>
        </div>
        {signature.error ? (
          <div className="text-destructive">
            <dt className="inline font-medium">Chi tiết lỗi: </dt>
            <dd className="inline break-all">{signature.error}</dd>
          </div>
        ) : null}
      </dl>
    </div>
  );
}

function SignatureFact({
  label,
  value,
}: {
  label: string;
  value: boolean | null;
}) {
  const Icon = value === null ? CircleDashed : value ? CheckCircle2 : CircleX;
  return (
    <div className="flex items-center gap-2 text-xs">
      <Icon
        aria-hidden="true"
        className={cn(
          'size-4 shrink-0',
          value === null
            ? 'text-muted-foreground'
            : value
              ? 'text-success'
              : 'text-destructive',
        )}
      />
      <span>{label}</span>
    </div>
  );
}
