import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Camera, LoaderCircle, Trash2 } from 'lucide-react';
import { useRef, useState, type ChangeEvent } from 'react';
import { toast } from 'sonner';

import { OperationError } from '@/components/common/operation-error';
import { UserAvatar } from '@/components/common/user-avatar';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import { authKeys } from '@/features/auth/api/auth-keys';
import type { CurrentUser } from '@/features/auth/types/auth';
import { getAuthErrorMessage } from '@/features/auth/utils/auth-error-message';
import { removeAvatar, uploadAvatar } from '@/features/users/api/profile-api';
import {
  AVATAR_ACCEPT,
  validateAvatarFile,
} from '@/features/users/utils/avatar-crop';

import { AvatarEditorDialog } from './avatar-editor-dialog';

export function AvatarManager({ user }: { user: CurrentUser }) {
  const queryClient = useQueryClient();
  const inputRef = useRef<HTMLInputElement>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [selectionError, setSelectionError] = useState<string | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [removeOpen, setRemoveOpen] = useState(false);
  const [removeError, setRemoveError] = useState<string | null>(null);

  const uploadMutation = useMutation({ mutationFn: uploadAvatar });
  const removeMutation = useMutation({ mutationFn: removeAvatar });

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    const error = validateAvatarFile(file);
    setSelectionError(error);
    setUploadError(null);
    if (!error) setSelectedFile(file);
  };

  const closeEditor = () => {
    setSelectedFile(null);
    setUploadError(null);
  };

  const handleSave = async (croppedFile: File) => {
    setUploadError(null);
    try {
      const updatedUser = await uploadMutation.mutateAsync(croppedFile);
      queryClient.setQueryData(authKeys.session(), updatedUser);
      toast.success('Đã cập nhật ảnh đại diện.');
      closeEditor();
    } catch (error) {
      setUploadError(
        getAuthErrorMessage(
          error,
          'Không thể tải ảnh đại diện lên. Vui lòng thử lại.',
        ),
      );
    }
  };

  const handleRemove = async () => {
    setRemoveError(null);
    try {
      const updatedUser = await removeMutation.mutateAsync();
      queryClient.setQueryData(authKeys.session(), updatedUser);
      toast.success('Đã xoá ảnh đại diện.');
      setRemoveOpen(false);
    } catch (error) {
      setRemoveError(
        getAuthErrorMessage(
          error,
          'Không thể xoá ảnh đại diện. Vui lòng thử lại.',
        ),
      );
    }
  };

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-5">
      <UserAvatar className="size-20 rounded-2xl text-2xl" user={user} />
      <div className="space-y-2">
        <div className="flex flex-wrap gap-2">
          <Button
            onClick={() => inputRef.current?.click()}
            size="sm"
            type="button"
            variant="outline"
          >
            <Camera aria-hidden="true" />
            {user.avatarUrl ? 'Đổi ảnh' : 'Tải ảnh lên'}
          </Button>
          {user.avatarUrl ? (
            <Button
              onClick={() => {
                setRemoveError(null);
                setRemoveOpen(true);
              }}
              size="sm"
              type="button"
              variant="ghost"
            >
              <Trash2 aria-hidden="true" />
              Xoá ảnh
            </Button>
          ) : null}
        </div>
        <p className="text-muted-foreground text-xs">
          JPG, PNG hoặc WebP, tối đa 5 MiB. Bạn có thể cắt, phóng to và xoay ảnh
          trước khi lưu.
        </p>
        <OperationError message={selectionError} />
      </div>

      <input
        accept={AVATAR_ACCEPT}
        className="sr-only"
        onChange={handleFileChange}
        ref={inputRef}
        tabIndex={-1}
        type="file"
      />

      {selectedFile ? (
        <AvatarEditorDialog
          errorMessage={uploadError}
          file={selectedFile}
          isSaving={uploadMutation.isPending}
          key={`${selectedFile.name}-${selectedFile.lastModified}-${selectedFile.size}`}
          onCancel={closeEditor}
          onSave={handleSave}
        />
      ) : null}

      <AlertDialog
        onOpenChange={(open) => {
          if (!removeMutation.isPending) setRemoveOpen(open);
        }}
        open={removeOpen}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Xoá ảnh đại diện?</AlertDialogTitle>
            <AlertDialogDescription>
              Tài khoản sẽ quay về avatar chữ cái mặc định. Bạn có thể tải ảnh
              khác lên bất kỳ lúc nào.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <OperationError message={removeError} />
          <AlertDialogFooter>
            <AlertDialogCancel disabled={removeMutation.isPending}>
              Huỷ
            </AlertDialogCancel>
            <AlertDialogAction
              disabled={removeMutation.isPending}
              onClick={(event) => {
                event.preventDefault();
                void handleRemove();
              }}
            >
              {removeMutation.isPending ? (
                <LoaderCircle aria-hidden="true" className="animate-spin" />
              ) : null}
              Xoá ảnh
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
