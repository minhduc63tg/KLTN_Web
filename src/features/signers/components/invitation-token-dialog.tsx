import { Copy, KeyRound } from 'lucide-react';
import { toast } from 'sonner';

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { buildGuestSigningUrl } from '@/features/guest-signing/utils/invitation-link';
import { formatDateTime } from '@/lib/formatters/date';

import type { Invitation } from '../types/signer';

interface InvitationTokenDialogProps {
  invitation: Invitation | null;
  signerName: string;
  onClose: () => void;
}

export function InvitationTokenDialog({
  invitation,
  signerName,
  onClose,
}: InvitationTokenDialogProps) {
  const invitationUrl =
    invitation && typeof window !== 'undefined'
      ? buildGuestSigningUrl(window.location.origin, invitation.invitationToken)
      : '';

  const copyInvitationUrl = async () => {
    if (!invitation) return;
    try {
      await navigator.clipboard.writeText(invitationUrl);
      toast.success('Đã sao chép liên kết ký dành cho khách.');
    } catch {
      toast.error('Không thể sao chép tự động. Hãy chọn và sao chép liên kết.');
    }
  };

  return (
    <AlertDialog
      open={Boolean(invitation)}
      onOpenChange={(open) => !open && onClose()}
    >
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle className="flex items-center gap-2">
            <KeyRound aria-hidden="true" className="size-5" />
            Lời mời dành cho {signerName}
          </AlertDialogTitle>
          <AlertDialogDescription>
            Liên kết chỉ được tạo trong bộ nhớ từ token API trả về và không được
            lưu trong frontend. Hãy chuyển liên kết qua kênh an toàn; token
            trong URL fragment sẽ được xoá khỏi thanh địa chỉ khi người ký mở
            trang.
          </AlertDialogDescription>
        </AlertDialogHeader>
        {invitation ? (
          <div className="space-y-3">
            <label className="text-sm font-medium" htmlFor="invitation-url">
              Liên kết ký dành cho khách
            </label>
            <div className="flex gap-2">
              <Input
                className="font-mono text-xs"
                id="invitation-url"
                onFocus={(event) => event.currentTarget.select()}
                readOnly
                value={invitationUrl}
              />
              <Button
                aria-label="Sao chép liên kết ký dành cho khách"
                onClick={() => void copyInvitationUrl()}
                size="icon"
                type="button"
                variant="outline"
              >
                <Copy aria-hidden="true" />
              </Button>
            </div>
            <p className="text-muted-foreground text-xs">
              Hết hạn: {formatDateTime(invitation.invitationExpiresAt)}
            </p>
          </div>
        ) : null}
        <AlertDialogFooter>
          <AlertDialogAction onClick={onClose}>
            Đã lưu liên kết
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
