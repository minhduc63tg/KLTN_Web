import { useMutation } from '@tanstack/react-query';
import { LoaderCircle, ShieldCheck } from 'lucide-react';

import { OperationError } from '@/components/common/operation-error';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { VerificationResultCard } from '@/features/blockchain/components/verification-result-card';
import { VerifyDocumentFileForm } from '@/features/blockchain/components/verify-document-file-form';
import { getBlockchainErrorMessage } from '@/features/blockchain/utils/blockchain-error-message';
import { issueFinalArtifactVerification } from '@/features/qr/api/qr-api';
import { PublicVerificationPanel } from '@/features/qr/components/public-verification-panel';

import {
  verifyFinalArtifact,
  verifyFinalArtifactFile,
} from '../api/final-artifact-api';
import { normalizeFinalArtifactVerification } from '../utils/final-artifact-verification';

export function FinalArtifactVerificationPanel({
  artifactId,
}: {
  artifactId: string;
}) {
  const storedVerification = useMutation({
    mutationFn: () => verifyFinalArtifact(artifactId),
  });
  const fileVerification = useMutation({
    mutationFn: (file: File) => verifyFinalArtifactFile(artifactId, file),
  });
  const result = fileVerification.data ?? storedVerification.data;

  return (
    <div className="space-y-6">
      <Alert>
        <AlertTitle>Xác minh PDF ký cuối</AlertTitle>
        <AlertDescription>
          PDF cuối và file nguồn trước khi ký có hash riêng. Bạn có thể kiểm tra
          bản ghi PDF đã lưu hoặc tải đúng PDF cuối lên để đối chiếu file đang
          giữ.
        </AlertDescription>
      </Alert>
      <div className="space-y-3">
        <Button
          disabled={storedVerification.isPending || fileVerification.isPending}
          onClick={() => {
            fileVerification.reset();
            storedVerification.reset();
            storedVerification.mutate();
          }}
          variant="outline"
        >
          {storedVerification.isPending ? (
            <LoaderCircle aria-hidden="true" className="animate-spin" />
          ) : (
            <ShieldCheck aria-hidden="true" />
          )}
          Kiểm tra bản ghi PDF cuối
        </Button>
        <OperationError
          message={
            storedVerification.error
              ? getBlockchainErrorMessage(storedVerification.error)
              : null
          }
        />
      </div>
      <VerifyDocumentFileForm
        documentLabel="PDF ký cuối"
        fileKind="final-pdf"
        disabled={storedVerification.isPending}
        onFileChange={() => {
          storedVerification.reset();
          fileVerification.reset();
        }}
        onVerify={async (file) => {
          storedVerification.reset();
          fileVerification.reset();
          await fileVerification.mutateAsync(file);
        }}
      />
      {result ? (
        <VerificationResultCard
          result={normalizeFinalArtifactVerification(result)}
        />
      ) : null}
      <PublicVerificationPanel
        documentLabel="PDF ký cuối"
        onIssue={() => issueFinalArtifactVerification(artifactId)}
      />
    </div>
  );
}
