import {
  CheckCircle2,
  CircleDashed,
  CircleX,
  Clock3,
  Database,
  ShieldCheck,
  ShieldX,
  UserRoundCog,
} from 'lucide-react';

import { CopyableValue } from '@/components/common/copyable-value';
import { MetadataGrid, MetadataItem } from '@/components/common/metadata-grid';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { cn } from '@/lib/utils';

import type { VerificationDisplayResult } from '../types/blockchain';
import { formatChainTimestamp } from '../utils/blockchain-timestamp';
import { PdfSignatureResults } from './pdf-signature-results';
import {
  getVerificationCheckItems,
  getVerificationPresentation,
  getVerificationTargetLabel,
  toInlineLabel,
} from '../utils/verification-result';

export function VerificationResultCard({
  result,
}: {
  result: VerificationDisplayResult;
}) {
  const checks = getVerificationCheckItems(result);
  const presentation = getVerificationPresentation(result);
  const isWarning = presentation.tone === 'warning';
  const hasUploadedFile = result.uploadedFileHash !== null;
  const recordLabel =
    result.targetType === 'FINAL_ARTIFACT' ? 'Bản ghi PDF cuối' : 'Bản ghi gốc';
  const isUploadedFileCheck = (key: string) =>
    key === 'uploadedFileMatchesDocument' ||
    key === 'pdfSignaturesValid' ||
    (hasUploadedFile && key === 'merkleProofValid');
  const uploadedFileChecks = checks.filter((check) =>
    isUploadedFileCheck(check.key),
  );
  const storedRecordChecks = checks.filter(
    (check) => !isUploadedFileCheck(check.key),
  );
  const ResultIcon = result.verified
    ? ShieldCheck
    : isWarning
      ? Clock3
      : ShieldX;
  const targetLabel = getVerificationTargetLabel(result.targetType);

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <span
              className={cn(
                'flex size-10 shrink-0 items-center justify-center rounded-xl ring-1',
                result.verified
                  ? 'bg-success-soft text-success-foreground ring-success/10'
                  : isWarning
                    ? 'bg-primary/10 text-primary ring-primary/10'
                    : 'bg-destructive/10 text-destructive ring-destructive/10',
              )}
            >
              <ResultIcon aria-hidden="true" className="size-5" />
            </span>
            <div>
              <CardTitle>
                {hasUploadedFile
                  ? 'Kết quả đối chiếu file và blockchain'
                  : `Kết quả xác minh ${toInlineLabel(recordLabel)}`}
              </CardTitle>
              <CardDescription className="mt-1">
                {hasUploadedFile
                  ? `File tải lên được đối chiếu với ${toInlineLabel(targetLabel)} và bằng chứng trên chain.`
                  : `${targetLabel} được đối chiếu qua hash đã lưu, Merkle proof và giao dịch trên chain.`}
              </CardDescription>
            </div>
          </div>
          <Badge
            variant={
              result.verified
                ? 'success'
                : isWarning
                  ? 'warning'
                  : 'destructive'
            }
          >
            {presentation.badgeLabel}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        <Alert
          className={cn(
            result.verified
              ? 'border-success/20 bg-success-soft/60'
              : isWarning
                ? 'border-primary/20 bg-primary/5'
                : 'border-destructive/25 bg-destructive/5',
          )}
          role="status"
        >
          <AlertTitle>{presentation.alertTitle}</AlertTitle>
          <AlertDescription>{presentation.alertDescription}</AlertDescription>
        </Alert>

        <section aria-label="Đối chiếu file tải lên">
          <h3 className="text-sm font-semibold">File bạn tải lên</h3>
          <p className="text-muted-foreground mt-1 text-xs leading-5">
            {hasUploadedFile
              ? 'Chỉ các mục trong nhóm này đánh giá file bạn vừa chọn.'
              : 'Chưa có file nào được tải lên. Kết quả bên dưới chưa xác nhận bản tài liệu bạn đang giữ.'}
          </p>
          <div className="mt-3 grid gap-3">
            {uploadedFileChecks.map((check) => (
              <VerificationCheck
                description={check.description}
                key={check.key}
                label={check.label}
                value={check.value}
              />
            ))}
          </div>
        </section>

        {hasUploadedFile && result.pdfSignatures ? (
          <PdfSignatureResults report={result.pdfSignatures} />
        ) : null}

        <section aria-label={`Bằng chứng của ${toInlineLabel(recordLabel)}`}>
          <h3 className="text-sm font-semibold">{recordLabel} và blockchain</h3>
          <p className="text-muted-foreground mt-1 text-xs leading-5">
            Các mục Đạt ở đây xác nhận hash đã lưu và giao dịch trên chain;
            chúng không có nghĩa file tải lên đã khớp.
          </p>
          <div className="mt-3 grid gap-3">
            {storedRecordChecks.map((check) => (
              <VerificationCheck
                description={check.description}
                key={check.key}
                label={check.label}
                value={check.value}
              />
            ))}
          </div>
        </section>

        <MetadataGrid>
          {result.chainId ? (
            <MetadataItem
              label="Mạng của bằng chứng / Chain ID"
              value={
                result.chainId === '80002'
                  ? 'Polygon Amoy / 80002'
                  : result.chainId
              }
            />
          ) : null}
          <MetadataItem
            icon={Database}
            label="Batch trên chain"
            value={result.chainBatchId ?? 'Không tìm thấy'}
          />
          <MetadataItem
            icon={Clock3}
            label="Thời điểm trên chain"
            value={formatChainTimestamp(result.chainTimestamp)}
          />
          <MetadataItem
            className="sm:col-span-2"
            icon={UserRoundCog}
            label="Địa chỉ thực thi"
            value={
              <span className="font-mono text-xs break-all">
                {result.executor ?? 'Không tìm thấy'}
              </span>
            }
          />
        </MetadataGrid>

        <CopyableValue
          label={
            result.targetType === 'FINAL_ARTIFACT'
              ? 'SHA-256 PDF cuối đã lưu'
              : 'SHA-256 tài liệu gốc đã lưu'
          }
          value={result.fileHash}
        />
        {result.uploadedFileHash ? (
          <CopyableValue
            label="SHA-256 file tải lên"
            value={result.uploadedFileHash}
          />
        ) : null}
        <CopyableValue label="Merkle root" value={result.merkleRoot} />
        <CopyableValue label="Transaction hash" value={result.txHash} />
      </CardContent>
    </Card>
  );
}

interface VerificationCheckProps {
  label: string;
  description: string;
  value: boolean | null;
}

function VerificationCheck({
  description,
  label,
  value,
}: VerificationCheckProps) {
  const Icon = value === null ? CircleDashed : value ? CheckCircle2 : CircleX;
  const stateLabel =
    value === null ? 'Chưa kiểm tra' : value ? 'Đạt' : 'Không đạt';

  return (
    <div className="bg-surface-subtle/70 border-border/60 flex items-start gap-3 rounded-xl border p-4">
      <Icon
        aria-hidden="true"
        className={cn(
          'mt-0.5 size-5 shrink-0',
          value === null
            ? 'text-muted-foreground'
            : value
              ? 'text-success'
              : 'text-destructive',
        )}
      />
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-sm font-semibold">{label}</p>
          <Badge
            variant={
              value === null ? 'outline' : value ? 'success' : 'destructive'
            }
          >
            {stateLabel}
          </Badge>
        </div>
        <p className="text-muted-foreground mt-1 text-xs leading-5">
          {description}
        </p>
      </div>
    </div>
  );
}
