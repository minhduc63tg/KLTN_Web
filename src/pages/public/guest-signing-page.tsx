import { ShieldCheck } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'sonner';

import { Brand } from '@/components/layout/brand';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  requestGuestOtp,
  signAsGuest,
  declineAsGuest,
  verifyGuestOtp,
} from '@/features/guest-signing/api/guest-signing-api';
import { GuestInvitationForm } from '@/features/guest-signing/components/guest-invitation-form';
import { GuestOtpForm } from '@/features/guest-signing/components/guest-otp-form';
import { GuestSignatureForm } from '@/features/guest-signing/components/guest-signature-form';
import { GuestSigningClosed } from '@/features/guest-signing/components/guest-signing-closed';
import { GuestSigningSuccess } from '@/features/guest-signing/components/guest-signing-success';
import { GuestSigningStepper } from '@/features/guest-signing/components/guest-signing-stepper';
import { guestSigningStorage } from '@/features/guest-signing/lib/guest-signing-storage';
import type { GuestInvitationFormValues } from '@/features/guest-signing/schemas/guest-signing-schema';
import type { GuestOtpFormValues } from '@/features/guest-signing/schemas/guest-signing-schema';
import type {
  GuestSigningAuthorization,
  GuestSigningResult,
  OtpChallenge,
} from '@/features/guest-signing/types/guest-signing';
import { recoverGuestSession } from '@/features/guest-signing/utils/guest-session-recovery';
import {
  getGuestSigningErrorMessage,
  isGuestSigningClosedError,
} from '@/features/guest-signing/utils/guest-signing-error-message';
import { readGuestInvitationFromHash } from '@/features/guest-signing/utils/invitation-link';
import type { SignDocumentFormValues } from '@/features/signers/schemas/sign-document-schema';
import type { SigningDocument } from '@/features/signers/types/signer';
import { useDocumentTitle } from '@/lib/use-document-title';

function readIncomingInvitation(): string {
  return typeof window === 'undefined'
    ? ''
    : readGuestInvitationFromHash(window.location.hash);
}

function removeUrlHash(): void {
  if (typeof window === 'undefined') return;
  const cleanUrl = `${window.location.pathname}${window.location.search}`;
  window.history.replaceState(window.history.state, '', cleanUrl);
}

function withRequestedAt(challenge: OtpChallenge): OtpChallenge {
  return { ...challenge, requestedAt: Date.now() };
}

const stepTitles = [
  'Xác nhận lời mời ký',
  'Nhập mã OTP',
  'Xem và ký tài liệu',
  'Kết quả ký',
] as const;

export function GuestSigningPage() {
  const [invitationSeed, setInvitationSeed] = useState(readIncomingInvitation);
  const [invitationToken, setInvitationToken] = useState<string | null>(
    () => invitationSeed || null,
  );
  const [challenge, setChallenge] = useState<OtpChallenge | null>(null);
  const [authorization, setAuthorization] =
    useState<GuestSigningAuthorization | null>(() =>
      invitationSeed ? null : guestSigningStorage.read(),
    );
  const [result, setResult] = useState<GuestSigningResult | null>(null);
  const [resultDocument, setResultDocument] = useState<SigningDocument | null>(
    null,
  );
  const [closedNotice, setClosedNotice] = useState<string | null>(null);
  const headingRef = useRef<HTMLHeadingElement | null>(null);
  const hasMountedRef = useRef(false);

  // The invitation token is a secret: keep it in memory only and scrub it from the address bar
  // and history as soon as it was read. A stale stored session must not outlive a new invitation.
  useEffect(() => {
    if (!readIncomingInvitation()) return;
    guestSigningStorage.clear();
    removeUrlHash();
  }, []);

  const currentStep =
    result || closedNotice ? 4 : authorization ? 3 : challenge ? 2 : 1;
  useDocumentTitle(`${stepTitles[currentStep - 1]} · ContractHub`);
  useEffect(() => {
    if (!hasMountedRef.current) {
      hasMountedRef.current = true;
      return;
    }
    headingRef.current?.focus();
  }, [currentStep]);

  const closeSession = (error: unknown) => {
    guestSigningStorage.clear();
    setAuthorization(null);
    setChallenge(null);
    setInvitationToken(null);
    setClosedNotice(
      getGuestSigningErrorMessage(
        error,
        'Yêu cầu ký này không còn có thể tiếp tục.',
      ),
    );
    removeUrlHash();
  };

  const handleRequestOtp = async (values: GuestInvitationFormValues) => {
    const nextChallenge = await requestGuestOtp({
      invitationToken: values.invitationToken,
    });
    setInvitationToken(values.invitationToken);
    setInvitationSeed('');
    setChallenge(withRequestedAt(nextChallenge));
    toast.success('OTP đã được tạo. Vui lòng kiểm tra kênh nhận mã.');
  };

  const handleResendOtp = async () => {
    if (!invitationToken) return;
    const nextChallenge = await requestGuestOtp({ invitationToken });
    setChallenge(withRequestedAt(nextChallenge));
    toast.success('Đã tạo OTP mới. OTP trước đó không còn hiệu lực.');
  };

  const handleVerifyOtp = async (values: GuestOtpFormValues) => {
    if (!invitationToken) return;
    const nextAuthorization = await verifyGuestOtp({
      invitationToken,
      otp: values.otp,
    });

    guestSigningStorage.write(nextAuthorization);
    setChallenge(null);
    setAuthorization(nextAuthorization);
    toast.success('OTP hợp lệ. Phiên ký dành cho khách đã sẵn sàng.');
  };

  const handleSign = async (values: SignDocumentFormValues) => {
    if (!authorization) return;
    let signed: GuestSigningResult;
    try {
      signed = await signAsGuest(authorization.signerId, {
        guestSigningToken: authorization.guestSigningToken,
        signature: values.signature,
        consent: true,
      });
    } catch (error) {
      if (isGuestSigningClosedError(error)) {
        closeSession(error);
        return;
      }
      throw error;
    }

    guestSigningStorage.clear();
    setResultDocument(authorization.document);
    setAuthorization(null);
    setResult(signed);
    removeUrlHash();
    toast.success('Đã ký tài liệu thành công.');
  };

  const handleUseAnotherInvitation = () => {
    guestSigningStorage.clear();
    setInvitationToken(null);
    setInvitationSeed('');
    setChallenge(null);
    setAuthorization(null);
    setResult(null);
    setResultDocument(null);
    setClosedNotice(null);
    removeUrlHash();
  };

  const handleRecoverSession = async () => {
    const recovery = await recoverGuestSession(invitationToken, (token) =>
      requestGuestOtp({ invitationToken: token }),
    );
    if (!recovery.ok) {
      toast.error(recovery.message);
      return;
    }
    // Only now is it safe to drop the old session: the new OTP was actually issued.
    guestSigningStorage.clear();
    setAuthorization(null);
    setChallenge(withRequestedAt(recovery.challenge));
    toast.success('Đã gửi OTP mới để khôi phục phiên ký.');
  };

  const handleDecline = async (reason: string) => {
    if (!authorization) return;
    let declined: GuestSigningResult;
    try {
      declined = await declineAsGuest(
        authorization.signerId,
        authorization.guestSigningToken,
        reason,
      );
    } catch (error) {
      if (isGuestSigningClosedError(error)) {
        closeSession(error);
        return;
      }
      throw error;
    }
    guestSigningStorage.clear();
    setResultDocument(authorization.document);
    setAuthorization(null);
    setChallenge(null);
    setInvitationToken(null);
    setResult(declined);
    removeUrlHash();
    toast.success('Đã ghi nhận từ chối. Yêu cầu ký đã kết thúc.');
  };

  return (
    <div className="bg-muted/30 min-h-screen">
      <a
        className="bg-background text-foreground focus-visible:ring-ring fixed top-3 left-3 z-50 -translate-y-20 rounded-md px-4 py-2 text-sm font-medium shadow-lg transition-transform focus:translate-y-0 focus-visible:ring-2"
        href="#guest-signing-content"
      >
        Bỏ qua đầu trang
      </a>
      <header className="bg-background border-b">
        <div className="mx-auto flex h-16 w-full max-w-5xl items-center justify-between gap-4 px-4 sm:px-6">
          <Brand />
          <div className="flex items-center gap-2">
            <Badge variant="outline">
              <ShieldCheck aria-hidden="true" />
              Phiên ký khách
            </Badge>
            <Button asChild className="hidden sm:inline-flex" variant="ghost">
              <Link to="/login">Đăng nhập</Link>
            </Button>
          </div>
        </div>
      </header>

      <main
        className="mx-auto w-full max-w-2xl space-y-6 px-4 py-8 sm:px-6 sm:py-12"
        id="guest-signing-content"
        tabIndex={-1}
      >
        <div className="text-center">
          <p className="text-primary text-sm font-semibold tracking-[0.12em] uppercase">
            Ký với lời mời
          </p>
          <h1
            className="mt-2 text-2xl font-semibold tracking-tight outline-none sm:text-3xl"
            ref={headingRef}
            tabIndex={-1}
          >
            Ký tài liệu bằng lời mời
          </h1>
          <p className="text-muted-foreground mt-3 text-sm leading-6">
            Xác minh lời mời bằng mã OTP, kiểm tra đúng tài liệu và xác nhận chữ
            ký trong một phiên bảo mật riêng.
          </p>
        </div>

        <GuestSigningStepper currentStep={currentStep} />

        {closedNotice ? (
          <GuestSigningClosed
            message={closedNotice}
            onStartAnother={handleUseAnotherInvitation}
          />
        ) : result ? (
          <GuestSigningSuccess
            document={resultDocument}
            onStartAnother={handleUseAnotherInvitation}
            result={result}
          />
        ) : authorization ? (
          <GuestSignatureForm
            authorization={authorization}
            onDecline={handleDecline}
            onSessionClosed={closeSession}
            onSign={handleSign}
            onRecoverSession={handleRecoverSession}
            onUseAnotherInvitation={handleUseAnotherInvitation}
          />
        ) : challenge ? (
          <GuestOtpForm
            challenge={challenge}
            onResend={handleResendOtp}
            onUseAnotherInvitation={handleUseAnotherInvitation}
            onVerify={handleVerifyOtp}
          />
        ) : (
          <GuestInvitationForm
            initialToken={invitationSeed}
            onRequestOtp={handleRequestOtp}
          />
        )}

        <p className="text-muted-foreground text-center text-xs leading-5">
          Không chia sẻ mã lời mời, OTP hoặc liên kết ký. ContractHub không lưu
          OTP trên trình duyệt.
        </p>
      </main>
    </div>
  );
}
