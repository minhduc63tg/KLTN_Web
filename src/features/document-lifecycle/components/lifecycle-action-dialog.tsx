import type { LucideIcon } from 'lucide-react';
import { useId, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { LoaderCircle } from 'lucide-react';
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { FormField } from '@/components/common/form-field';
import { FormApiError } from '@/features/auth/components/form-api-error';
import {
  signingDecisionSchema,
  type SigningDecisionValues,
} from '../lifecycle-schema';
import { getLifecycleError } from '../lifecycle-error';

interface Props {
  label: string;
  /** Optional icon shown in the trigger button. */
  icon?: LucideIcon;
  title: string;
  description: string;
  needsReason?: boolean;
  destructive?: boolean;
  disabled?: boolean;
  onConfirm: (reason?: string) => Promise<void>;
  /** Maps a failed confirmation to user-facing text; defaults to the owner-oriented mapper. */
  getErrorMessage?: (error: unknown) => string;
}
export function LifecycleActionDialog({
  label,
  icon: Icon,
  title,
  description,
  needsReason = false,
  destructive = false,
  disabled = false,
  onConfirm,
  getErrorMessage = getLifecycleError,
}: Props) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const form = useForm<SigningDecisionValues>({
    resolver: needsReason ? zodResolver(signingDecisionSchema) : undefined,
    defaultValues: { reason: '' },
  });
  const submit = form.handleSubmit(async (values) => {
    form.clearErrors('root');
    try {
      await onConfirm(needsReason ? values.reason : undefined);
      setOpen(false);
      form.reset();
    } catch (error) {
      form.setError('root', { message: getErrorMessage(error) });
    }
  });
  return (
    <AlertDialog
      open={open}
      onOpenChange={(next) => {
        if (form.formState.isSubmitting) return;
        setOpen(next);
        if (!next) form.reset();
      }}
    >
      <AlertDialogTrigger asChild>
        <Button
          className={
            destructive
              ? 'text-destructive hover:text-destructive hover:border-destructive/30'
              : undefined
          }
          disabled={disabled}
          size="sm"
          type="button"
          variant="outline"
        >
          {Icon ? <Icon aria-hidden="true" /> : null}
          {label}
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{title}</AlertDialogTitle>
          <AlertDialogDescription>{description}</AlertDialogDescription>
        </AlertDialogHeader>
        <form noValidate className="space-y-4" onSubmit={submit}>
          {needsReason ? (
            <FormField
              id={id}
              label="Lý do"
              hint="5–1.000 ký tự. Lý do được chia sẻ với những người tham gia hồ sơ."
              error={form.formState.errors.reason?.message}
            >
              <Textarea
                id={id}
                maxLength={1000}
                aria-invalid={Boolean(form.formState.errors.reason)}
                disabled={form.formState.isSubmitting}
                {...form.register('reason')}
              />
            </FormField>
          ) : null}
          <FormApiError message={form.formState.errors.root?.message} />
          <AlertDialogFooter>
            <AlertDialogCancel
              type="button"
              disabled={form.formState.isSubmitting}
            >
              Quay lại
            </AlertDialogCancel>
            <Button
              type="submit"
              variant={destructive ? 'destructive' : 'default'}
              disabled={form.formState.isSubmitting}
            >
              {form.formState.isSubmitting ? (
                <LoaderCircle aria-hidden="true" className="animate-spin" />
              ) : null}
              {form.formState.isSubmitting ? 'Đang xử lý…' : label}
            </Button>
          </AlertDialogFooter>
        </form>
      </AlertDialogContent>
    </AlertDialog>
  );
}
