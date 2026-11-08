import { CircleSlash, RotateCcw } from 'lucide-react';
import { Link } from 'react-router-dom';

import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';

interface GuestSigningClosedProps {
  message: string;
  onStartAnother: () => void;
}

/** Shown when the backend reports that this signing request can no longer be continued. */
export function GuestSigningClosed({
  message,
  onStartAnother,
}: GuestSigningClosedProps) {
  return (
    <Card>
      <CardHeader className="items-center text-center">
        <div className="bg-muted text-muted-foreground mb-2 flex size-12 items-center justify-center rounded-full">
          <CircleSlash aria-hidden="true" className="size-6" />
        </div>
        <CardTitle>Yêu cầu ký đã kết thúc</CardTitle>
        <CardDescription className="leading-6" role="alert">
          {message}
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-2 sm:flex-row sm:justify-center">
        <Button onClick={onStartAnother} type="button" variant="outline">
          <RotateCcw aria-hidden="true" />
          Dùng lời mời khác
        </Button>
        <Button asChild variant="ghost">
          <Link to="/login">Đăng nhập</Link>
        </Button>
      </CardContent>
    </Card>
  );
}
