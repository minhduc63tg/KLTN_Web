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
  const copyToken = async () => {
    if (!invitation) return;
    try {
      await navigator.clipboard.writeText(invitation.invitationToken);
      toast.success('Đã sao chép invitation token.');
    } catch {
      toast.error('Không thể sao chép tự động. Hãy chọn và sao chép token.');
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
            Token chỉ được API trả về tại thời điểm này và không được lưu trong
            frontend. Hãy chuyển token qua kênh an toàn. Public invitation URL
            sẽ được xác định khi triển khai guest signing ở W9.
          </AlertDialogDescription>
        </AlertDialogHeader>
        {invitation ? (
          <div className="space-y-3">
            <label className="text-sm font-medium" htmlFor="invitation-token">
              Invitation token
            </label>
            <div className="flex gap-2">
              <Input
                className="font-mono text-xs"
                id="invitation-token"
                onFocus={(event) => event.currentTarget.select()}
                readOnly
                value={invitation.invitationToken}
              />
              <Button
                aria-label="Sao chép invitation token"
                onClick={() => void copyToken()}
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
          <AlertDialogAction onClick={onClose}>Đã lưu token</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
