import { useMutation, useQuery } from '@tanstack/react-query';
import { ShieldCheck } from 'lucide-react';
import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';

import { ErrorState } from '@/components/common/error-state';
import { LoadingState } from '@/components/common/loading-state';
import { Brand } from '@/components/layout/brand';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { DemoRootCertificateHelp } from '@/features/blockchain/components/demo-root-certificate-help';
import { VerificationResultCard } from '@/features/blockchain/components/verification-result-card';
import { VerifyDocumentFileForm } from '@/features/blockchain/components/verify-document-file-form';
import {
  verifyPublicDocument,
  verifyPublicDocumentFile,
} from '@/features/qr/api/qr-api';
import { qrKeys } from '@/features/qr/api/qr-keys';
import { PublicDocumentMetadataCard } from '@/features/qr/components/public-document-metadata-card';
import type { PublicVerificationResponse } from '@/features/qr/types/qr';
import {
  getQrErrorMessage,
  getQrErrorPresentation,
} from '@/features/qr/utils/qr-error-message';
import { useDocumentTitle } from '@/lib/use-document-title';

interface FileVerificationState {
  code: string;
  result: PublicVerificationResponse;
}

export function PublicVerificationPage() {
  const { code = '' } = useParams<{ code: string }>();
  useDocumentTitle('Xác minh tài liệu · ContractHub');
  const [fileVerification, setFileVerification] =
    useState<FileVerificationState | null>(null);

  const verificationQuery = useQuery({
    queryKey: qrKeys.publicVerification(code),
    queryFn: () => verifyPublicDocument(code),
    enabled: Boolean(code),
    retry: false,
    staleTime: 0,
    refetchOnMount: 'always',
    refetchOnWindowFocus: true,
  });
  const fileVerificationMutation = useMutation({
    mutationFn: ({ requestCode, file }: { requestCode: string; file: File }) =>
      verifyPublicDocumentFile(requestCode, file),
    onSuccess: (result, { requestCode }) =>
      setFileVerification({ code: requestCode, result }),
  });

  const verificationResult =
    fileVerification?.code === code
      ? fileVerification.result
      : verificationQuery.data;

  let content;
  if (verificationQuery.isPending) {
    content = (
      <LoadingState
        className="bg-surface min-h-72 rounded-2xl border"
        label="Đang xác minh tài liệu công khai"
      />
    );
  } else if (verificationQuery.isError) {
    const error = getQrErrorPresentation(verificationQuery.error);
    content = (
      <ErrorState
        message={error.message}
        onRetry={
          error.retryable
            ? () => {
                setFileVerification(null);
                void verificationQuery.refetch();
              }
            : undefined
        }
        title={error.title}
      />
    );
  } else if (verificationResult) {
    const documentLabel =
      verificationResult.targetType === 'FINAL_ARTIFACT'
        ? `PDF ký cuối của tài liệu ${verificationResult.documentCode}`
        : verificationResult.targetType === 'CONTRACT_VERSION'
          ? `hợp đồng ${verificationResult.contractCode}`
          : `phụ lục ${verificationResult.documentCode}`;

    content = (
      <div className="space-y-6">
        <PublicDocumentMetadataCard code={code} result={verificationResult} />
        {verificationResult.targetType === 'FINAL_ARTIFACT' ? (
          <Alert>
            <AlertTitle>Liên kết xác minh dành cho PDF ký cuối</AlertTitle>
            <AlertDescription>
              Chọn đúng file PDF kết quả đã nhận từ hệ thống (PDF đã ký số hoặc
              PDF có các trang bằng chứng chữ ký). File nguồn trước khi ký là
              một tài liệu khác và sẽ không khớp mã này. Với PDF đã ký số, hệ
              thống còn kiểm tra từng chữ ký số trong file.
            </AlertDescription>
          </Alert>
        ) : null}
        {verificationResult.targetType === 'FINAL_ARTIFACT' ? (
          <DemoRootCertificateHelp />
        ) : null}
        <VerificationResultCard result={verificationResult} />
        <VerifyDocumentFileForm
          key={code}
          documentLabel={documentLabel}
          fileKind={
            verificationResult.targetType === 'FINAL_ARTIFACT'
              ? 'final-pdf'
              : 'document'
          }
          getErrorMessage={getQrErrorMessage}
          onFileChange={() => {
            fileVerificationMutation.reset();
            setFileVerification(null);
          }}
          onVerify={async (file) => {
            await fileVerificationMutation.mutateAsync({
              requestCode: code,
              file,
            });
          }}
        />
      </div>
    );
  }

  return (
    <div className="bg-muted/30 min-h-screen">
      <a
        className="bg-background text-foreground focus-visible:ring-ring fixed top-3 left-3 z-50 -translate-y-20 rounded-md px-4 py-2 text-sm font-medium shadow-lg transition-transform focus:translate-y-0 focus-visible:ring-2"
        href="#public-verification-content"
      >
        Bỏ qua đầu trang
      </a>
      <header className="bg-background border-b">
        <div className="mx-auto flex h-16 w-full max-w-5xl items-center justify-between gap-4 px-4 sm:px-6">
          <Brand />
          <div className="flex items-center gap-2">
            <Badge variant="outline">
              <ShieldCheck aria-hidden="true" />
              Xác minh công khai
            </Badge>
            <Button asChild className="hidden sm:inline-flex" variant="ghost">
              <Link to="/login">Đăng nhập</Link>
            </Button>
          </div>
        </div>
      </header>

      <main
        className="mx-auto w-full max-w-4xl space-y-7 px-4 py-8 sm:px-6 sm:py-12"
        id="public-verification-content"
        tabIndex={-1}
      >
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-primary text-sm font-semibold tracking-[0.12em] uppercase">
            Kiểm chứng tài liệu
          </p>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">
            Xác minh tài liệu trên blockchain
          </h1>
          <p className="text-muted-foreground mt-3 text-sm leading-6">
            Kết quả dưới đây được lấy trực tiếp từ dịch vụ xác minh. Bạn có thể
            tải bản tài liệu đang giữ để đối chiếu SHA-256 mà không cần đăng
            nhập.
          </p>
        </div>

        {content}

        <p className="text-muted-foreground text-center text-xs leading-5">
          File tải lên chỉ được dùng để tính hash và đối chiếu trong request; hệ
          thống không lưu file này. Không có dữ liệu người ký hoặc tài khoản nào
          được công khai.
        </p>
      </main>
    </div>
  );
}
