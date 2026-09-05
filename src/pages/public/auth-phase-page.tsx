import { ArrowLeft, LockKeyhole } from 'lucide-react';
import { Link } from 'react-router-dom';

import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';

interface AuthPhasePageProps {
  mode: 'login' | 'register';
}

export function AuthPhasePage({ mode }: AuthPhasePageProps) {
  const title = mode === 'login' ? 'Đăng nhập' : 'Tạo tài khoản';

  return (
    <Card>
      <CardHeader>
        <div className="bg-primary/10 text-primary mb-2 flex size-10 items-center justify-center rounded-lg">
          <LockKeyhole aria-hidden="true" className="size-5" />
        </div>
        <CardTitle className="text-xl">{title}</CardTitle>
        <CardDescription className="leading-6">
          Màn hình {title.toLocaleLowerCase('vi')} thuộc Phase W2. W1 chỉ thiết
          lập AuthLayout và route nền, không gửi thông tin xác thực.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <p className="bg-muted text-muted-foreground rounded-lg px-4 py-3 text-sm leading-6">
          Không có dữ liệu giả hoặc phiên đăng nhập tạm thời trong review gate
          này.
        </p>
      </CardContent>
      <CardFooter>
        <Button asChild variant="outline">
          <Link to="/app">
            <ArrowLeft aria-hidden="true" />
            Về trang nền tảng
          </Link>
        </Button>
      </CardFooter>
    </Card>
  );
}
