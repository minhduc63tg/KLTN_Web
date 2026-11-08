import { CircleAlert } from 'lucide-react';

import { Alert, AlertDescription } from '@/components/ui/alert';

interface FormApiErrorProps {
  message?: string;
}

export function FormApiError({ message }: FormApiErrorProps) {
  if (!message) {
    return null;
  }

  return (
    <Alert className="border-destructive/30 bg-destructive/5" role="alert">
      <div className="flex items-start gap-2.5">
        <CircleAlert
          aria-hidden="true"
          className="text-destructive mt-0.5 size-4 shrink-0"
        />
        <AlertDescription className="text-foreground">
          {message}
        </AlertDescription>
      </div>
    </Alert>
  );
}
