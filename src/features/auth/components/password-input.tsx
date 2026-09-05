import { Eye, EyeOff } from 'lucide-react';
import { forwardRef, useState } from 'react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

type PasswordInputProps = Omit<React.ComponentProps<typeof Input>, 'type'>;

export const PasswordInput = forwardRef<HTMLInputElement, PasswordInputProps>(
  function PasswordInput(props, ref) {
    const [visible, setVisible] = useState(false);

    return (
      <div className="relative">
        <Input
          className="pr-11"
          ref={ref}
          type={visible ? 'text' : 'password'}
          {...props}
        />
        <Button
          aria-label={visible ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
          className="text-muted-foreground absolute top-1/2 right-1 -translate-y-1/2"
          onClick={() => setVisible((current) => !current)}
          size="icon"
          tabIndex={-1}
          type="button"
          variant="ghost"
        >
          {visible ? <EyeOff aria-hidden="true" /> : <Eye aria-hidden="true" />}
        </Button>
      </div>
    );
  },
);
