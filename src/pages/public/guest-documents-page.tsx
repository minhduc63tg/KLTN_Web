import { zodResolver } from '@hookform/resolvers/zod';
import {
  Download,
  KeyRound,
  LoaderCircle,
  Mail,
  ShieldCheck,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useLocation } from 'react-router-dom';
import { z } from 'zod';
import { Brand } from '@/components/layout/brand';
import { CopyableValue } from '@/components/common/copyable-value';
import { ErrorState } from '@/components/common/error-state';
import { FormField } from '@/components/common/form-field';
import { OperationError } from '@/components/common/operation-error';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { VerificationResultCard } from '@/features/blockchain/components/verification-result-card';
import { VerifyDocumentFileForm } from '@/features/blockchain/components/verify-document-file-form';
import type { FinalArtifactVerification } from '@/features/final-artifacts/types/final-artifact';
import { normalizeFinalArtifactVerification } from '@/features/final-artifacts/utils/final-artifact-verification';
import {
  downloadGuestFinalDocument,
  getGuestFinalDocument,
  requestReceiptOtp,
  verifyGuestFinalDocument,
  verifyReceiptOtp,
  type GuestFinalDocument,
  type ReceiptAuthorization,
  type ReceiptChallenge,
} from '@/features/guest-documents/api/guest-document-api';
import {
  readReceiptId,
  receiptFileName,
  receiptErrorMessage,
} from '@/features/guest-documents/utils/guest-document-ux';
import { ApiError } from '@/lib/api/api-error';
import { formatDateTime } from '@/lib/formatters/date';
import { useDocumentTitle } from '@/lib/use-document-title';

const otpSchema = z.object({
  otp: z.string().regex(/^\d{6}$/, 'Nhập đúng 6 chữ số OTP.'),
});

function ReceiptWorkspace({ deliveryId }: { deliveryId: string }) {
  const [challenge, setChallenge] = useState<ReceiptChallenge | null>(null);
  const [authorization, setAuthorization] =
    useState<ReceiptAuthorization | null>(null);
  const [document, setDocument] = useState<GuestFinalDocument | null>(null);
  const [verification, setVerification] =
    useState<FinalArtifactVerification | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [now, setNow] = useState(Date.now);
  const form = useForm<z.infer<typeof otpSchema>>({
    resolver: zodResolver(otpSchema),
    defaultValues: { otp: '' },
    mode: 'onChange',
  });
  const resendSeconds = challenge
    ? Math.max(
        0,
        Math.ceil((Date.parse(challenge.resendAvailableAt) - now) / 1000),
      )
    : 0;
  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);
  useEffect(() => {
    if (!authorization) return;
    const timer = window.setTimeout(
      () => {
        setAuthorization(null);
        setDocument(null);
        setVerification(null);
        setChallenge(null);
        setNotice(
          'Phiên nhận bản cuối đã hết hạn. Yêu cầu OTP mới để tiếp tục; không cần ký lại.',
        );
      },
      Math.max(0, Date.parse(authorization.expiresAt) - Date.now()),
    );
    return () => window.clearTimeout(timer);
  }, [authorization]);

  const clearSession = () => {
    setAuthorization(null);
    setDocument(null);
    setVerification(null);
    setChallenge(null);
    form.reset();
  };
  const handleError = (cause: unknown) => {
    // A wrong OTP is retryable within the same challenge; do not force a new email.
    if (cause instanceof ApiError && cause.status === 401 && authorization)
      clearSession();
    const message = receiptErrorMessage(cause);
    if (
      cause instanceof ApiError &&
      [
        'FINAL_ARTIFACT_ANCHOR_NOT_FOUND',
        'BLOCKCHAIN_VERIFICATION_UNAVAILABLE',
      ].includes(cause.code ?? '')
    )
      setNotice(message);
    else setError(message);
  };
  const perform = async (work: () => Promise<void>) => {
    setBusy(true);
    setError(null);
    setNotice(null);
    try {
      await work();
    } catch (cause) {
      handleError(cause);
    } finally {
      setBusy(false);
    }
  };
  const requestCode = () =>
    perform(async () => {
      const result = await requestReceiptOtp(deliveryId);
      setChallenge(result);
      form.reset();
      setNotice(
        'Nếu liên kết còn hợp lệ, OTP đã được gửi đến email người ký ban đầu. Kiểm tra cả thư rác.',
      );
    });
  const verifyCode = form.handleSubmit(({ otp }) =>
    perform(async () => {
      const session = await verifyReceiptOtp(deliveryId, otp);
      setAuthorization(session);
      form.reset();
      setDocument(await getGuestFinalDocument(deliveryId, session.accessToken));
    }),
  );

  return (
    <div className="space-y-6">
      <OperationError message={error} />
      {notice ? (
        <Alert role="status">
          <AlertTitle>Thông tin</AlertTitle>
          <AlertDescription>{notice}</AlertDescription>
        </Alert>
      ) : null}
      {!authorization ? (
        <Card>
          <CardHeader>
            <CardTitle>Xác minh email để nhận bản cuối</CardTitle>
            <CardDescription>
              Đây không phải yêu cầu ký thêm. Liên kết này không tự cấp quyền
              tải file; OTP chỉ được gửi đến đúng email guest đã ký tài liệu.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-5">
            <Button
              disabled={busy || resendSeconds > 0}
              onClick={() => {
                void requestCode();
              }}
              variant={challenge ? 'outline' : 'default'}
            >
              {busy ? (
                <LoaderCircle aria-hidden="true" className="animate-spin" />
              ) : (
                <Mail aria-hidden="true" />
              )}
              {resendSeconds
                ? `Gửi lại sau ${resendSeconds}s`
                : challenge
                  ? 'Gửi lại OTP'
                  : 'Gửi OTP đến email người ký'}
            </Button>
            {challenge ? (
              <form className="space-y-4" onSubmit={verifyCode} noValidate>
                <p className="text-muted-foreground text-sm">
                  OTP hết hạn lúc {formatDateTime(challenge.expiresAt)}. Mã dùng
                  một lần; gửi lại sẽ thay mã trước đó.
                </p>
                <FormField
                  id="receipt-otp"
                  label="OTP nhận PDF cuối"
                  error={form.formState.errors.otp?.message}
                >
                  <Input
                    id="receipt-otp"
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    maxLength={6}
                    disabled={busy}
                    {...form.register('otp')}
                  />
                </FormField>
                <Button
                  disabled={busy || !form.formState.isValid}
                  type="submit"
                >
                  <KeyRound aria-hidden="true" />
                  Xác minh và mở bản cuối
                </Button>
              </form>
            ) : null}
          </CardContent>
        </Card>
      ) : document ? (
        <>
          <Card>
            <CardHeader>
              <CardTitle>
                {document.documentCode} — {document.title}
              </CardTitle>
              <CardDescription>
                PDF ký cuối của{' '}
                {document.documentType === 'APPENDIX' ? 'phụ lục' : 'hợp đồng'}{' '}
                · Tạo lúc {formatDateTime(document.generatedAt)}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <Alert>
                <AlertTitle>
                  PDF đã sẵn sàng; blockchain là bước riêng
                </AlertTitle>
                <AlertDescription>
                  Bạn có thể tải bản cuối ngay. Kết quả xác minh chỉ xuất hiện
                  khi bạn yêu cầu kiểm tra; thiếu anchor hoặc lỗi RPC không có
                  nghĩa PDF bị sửa.
                </AlertDescription>
              </Alert>
              <p className="text-muted-foreground text-sm">
                Phiên nhận bản cuối hết hạn lúc{' '}
                {formatDateTime(authorization.expiresAt)}. Phiên chỉ lưu trong
                bộ nhớ trang; tải lại trang cần xác minh OTP lại.
              </p>
              <CopyableValue
                label="SHA-256 PDF ký cuối"
                value={document.fileHash}
              />
              <div className="flex flex-wrap gap-2">
                <Button
                  disabled={busy}
                  onClick={() => {
                    void perform(async () => {
                      const blob = await downloadGuestFinalDocument(
                        deliveryId,
                        authorization.accessToken,
                      );
                      const url = URL.createObjectURL(blob);
                      const link = window.document.createElement('a');
                      link.href = url;
                      link.download = receiptFileName(document.documentCode);
                      link.click();
                      window.setTimeout(() => URL.revokeObjectURL(url), 30_000);
                    });
                  }}
                >
                  <Download aria-hidden="true" />
                  Tải PDF ký cuối
                </Button>
                <Button
                  variant="outline"
                  disabled={busy}
                  onClick={() => {
                    void perform(async () => {
                      setVerification(null);
                      setVerification(
                        await verifyGuestFinalDocument(
                          deliveryId,
                          authorization.accessToken,
                        ),
                      );
                    });
                  }}
                >
                  <ShieldCheck aria-hidden="true" />
                  Kiểm tra bản ghi PDF cuối
                </Button>
                <Button variant="ghost" disabled={busy} onClick={clearSession}>
                  Đóng phiên trên trang này
                </Button>
              </div>
            </CardContent>
          </Card>
          <VerifyDocumentFileForm
            documentLabel="PDF ký cuối của bạn"
            fileKind="final-pdf"
            disabled={busy}
            getErrorMessage={receiptErrorMessage}
            onFileChange={() => {
              setVerification(null);
              setNotice(null);
            }}
            onVerify={async (file) => {
              await perform(async () => {
                setVerification(null);
                setVerification(
                  await verifyGuestFinalDocument(
                    deliveryId,
                    authorization.accessToken,
                    file,
                  ),
                );
              });
            }}
          />
          {verification ? (
            <VerificationResultCard
              result={normalizeFinalArtifactVerification(verification)}
            />
          ) : null}
        </>
      ) : (
        <Card>
          <CardContent className="space-y-3 pt-6">
            <p>Chưa tải được thông tin bản cuối.</p>
            <Button
              disabled={busy}
              onClick={() => {
                void perform(async () => {
                  setDocument(
                    await getGuestFinalDocument(
                      deliveryId,
                      authorization.accessToken,
                    ),
                  );
                });
              }}
            >
              Tải lại thông tin bản cuối
            </Button>
            <Button variant="ghost" onClick={clearSession}>
              Xác minh email lại
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

export function GuestDocumentsPage() {
  const location = useLocation();
  const deliveryId = readReceiptId(location.hash);
  useDocumentTitle('Nhận bản PDF ký cuối · ContractHub');
  return (
    <div className="bg-muted/30 min-h-screen">
      <header className="bg-background border-b">
        <div className="mx-auto max-w-4xl px-4 py-4">
          <Brand />
        </div>
      </header>
      <main className="mx-auto max-w-4xl space-y-6 px-4 py-8">
        <h1 className="text-2xl font-semibold">Nhận PDF ký cuối</h1>
        <p className="text-muted-foreground text-sm">
          Trang riêng cho guest đã ký. Không cần tài khoản ContractHub và không
          dùng QR công khai để cấp quyền tải file.
        </p>
        {deliveryId ? (
          <ReceiptWorkspace key={deliveryId} deliveryId={deliveryId} />
        ) : (
          <div className="space-y-4">
            <ErrorState
              title="Thiếu liên kết nhận bản cuối"
              message="Hãy mở đúng liên kết trong email “PDF ký cuối đã sẵn sàng”. Không dùng lại link mời ký hoặc QR xác minh công khai ở đây."
            />
            <Alert>
              <AlertTitle>Cách lấy lại liên kết</AlertTitle>
              <AlertDescription className="space-y-2 leading-6">
                <ol className="list-decimal space-y-1 pl-5">
                  <li>
                    Mở lại email có tiêu đề “PDF ký cuối đã sẵn sàng” (kiểm tra
                    cả thư rác) và bấm nút trong email thay vì sao chép liên kết
                    thủ công, vì phần sau dấu # dễ bị cắt mất.
                  </li>
                  <li>
                    Nếu chưa nhận được email, PDF có thể chưa được tạo xong vì
                    còn người ký khác chưa hoàn tất. Hãy chờ vài phút.
                  </li>
                  <li>
                    Nếu không còn email, nhờ chủ hợp đồng bấm “Gửi bản cuối cho
                    khách” để gửi lại. Bạn không cần ký lại tài liệu.
                  </li>
                </ol>
                <p>
                  Chỉ muốn kiểm tra một tài liệu?{' '}
                  <Link
                    className="text-primary font-medium hover:underline"
                    to="/verify"
                  >
                    Tra cứu bằng mã xác minh
                  </Link>
                  .
                </p>
              </AlertDescription>
            </Alert>
          </div>
        )}
      </main>
    </div>
  );
}
