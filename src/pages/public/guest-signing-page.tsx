import { ShieldCheck } from 'lucide-react';
import { useEffect, useState } from 'react';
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
import { readGuestInvitationFromHash } from '@/features/guest-signing/utils/invitation-link';
import type { SignDocumentFormValues } from '@/features/signers/schemas/sign-document-schema';

function readIncomingInvitation(): string {
  return typeof window === 'undefined'
    ? ''
    : readGuestInvitationFromHash(window.location.hash);
}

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

  useEffect(() => {
    if (!readIncomingInvitation() || authorization) return;
    guestSigningStorage.clear();
  }, [authorization]);

  const handleRequestOtp = async (values: GuestInvitationFormValues) => {
    const nextChallenge = await requestGuestOtp({
      invitationToken: values.invitationToken,
    });
    setInvitationToken(values.invitationToken);
    setInvitationSeed('');
    setChallenge(nextChallenge);
    toast.success('OTP đã được tạo. Vui lòng kiểm tra kênh nhận mã.');
  };

  const handleResendOtp = async () => {
    if (!invitationToken) return;
    const nextChallenge = await requestGuestOtp({ invitationToken });
    setChallenge(nextChallenge);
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
    const signed = await signAsGuest(authorization.signerId, {
      guestSigningToken: authorization.guestSigningToken,
      signature: values.signature,
      consent: true,
    });

    guestSigningStorage.clear();
    setAuthorization(null);
    setResult(signed);
    if (typeof window !== 'undefined') {
      const cleanUrl = `${window.location.pathname}${window.location.search}`;
      window.history.replaceState(window.history.state, '', cleanUrl);
    }
    toast.success('Đã ký tài liệu thành công.');
  };

  const handleUseAnotherInvitation = () => {
    guestSigningStorage.clear();
    guestSigningStorage.clear();
    setInvitationToken(null);
    setInvitationSeed('');
    setChallenge(null);
    setAuthorization(null);
    setResult(null);
    if (typeof window !== 'undefined') {
      const cleanUrl = `${window.location.pathname}${window.location.search}`;
      window.history.replaceState(window.history.state, '', cleanUrl);
    }
  };

  const handleRecoverSession = async () => {
    if (!invitationToken) {
      setAuthorization(null);
      toast.error('Không còn liên kết phục hồi. Hãy mở lại email mời ký.');
      return;
    }
    guestSigningStorage.clear();
    setAuthorization(null);
    const nextChallenge = await requestGuestOtp({ invitationToken });
    setChallenge(nextChallenge);
    toast.success('Đã gửi OTP mới để khôi phục phiên ký.');
  };

  const currentStep = result ? 4 : authorization ? 3 : challenge ? 2 : 1;
  const handleDecline = async (reason: string) => {
    if (!authorization) return;
    const declined = await declineAsGuest(
      authorization.signerId,
      authorization.guestSigningToken,
      reason,
    );
    guestSigningStorage.clear();
    setAuthorization(null);
    setChallenge(null);
    setInvitationToken(null);
    setResult(declined);
    window.history.replaceState(
      window.history.state,
      '',
      `${window.location.pathname}${window.location.search}`,
    );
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
          <h1 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">
            Ký tài liệu bằng lời mời
          </h1>
          <p className="text-muted-foreground mt-3 text-sm leading-6">
            Xác minh lời mời bằng mã OTP, kiểm tra đúng tài liệu và xác nhận chữ
            ký trong một phiên bảo mật riêng.
          </p>
        </div>

        <GuestSigningStepper currentStep={currentStep} />

        {result ? (
          <GuestSigningSuccess
            onStartAnother={handleUseAnotherInvitation}
            result={result}
          />
        ) : authorization ? (
          <GuestSignatureForm
            authorization={authorization}
            onDecline={handleDecline}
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
