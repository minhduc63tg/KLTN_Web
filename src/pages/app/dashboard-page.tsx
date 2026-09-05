import { ArrowRight, FileCheck2, ShieldCheck, UserRound } from 'lucide-react';
import { Link } from 'react-router-dom';

import { PageHeader } from '@/components/common/page-header';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { useAuth } from '@/features/auth/hooks/use-auth';

export function DashboardPage() {
  const { user } = useAuth();

  return (
    <div className="space-y-8">
      <PageHeader
        description="Phiên đăng nhập đã được xác minh với backend. Các workflow nghiệp vụ sẽ được bổ sung theo từng phase."
        title={`Xin chào${user?.fullName ? `, ${user.fullName}` : ''}`}
      />

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <div className="bg-primary/10 text-primary mb-2 flex size-10 items-center justify-center rounded-lg">
              <FileCheck2 aria-hidden="true" className="size-5" />
            </div>
            <CardTitle>Authentication đã sẵn sàng</CardTitle>
            <CardDescription className="leading-6">
              Đăng nhập, đăng ký, khôi phục phiên, refresh token và route
              protection đang dùng contract thật của NestJS.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="secondary">
                <ShieldCheck aria-hidden="true" />
                Phiên hợp lệ
              </Badge>
              {user ? (
                <Badge variant="outline">Vai trò: {user.role}</Badge>
              ) : null}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="bg-primary/10 text-primary mb-2 flex size-10 items-center justify-center rounded-lg">
              <UserRound aria-hidden="true" className="size-5" />
            </div>
            <CardTitle>Hồ sơ tài khoản</CardTitle>
            <CardDescription className="leading-6">
              Cập nhật thông tin, đổi mật khẩu và quản lý phiên đăng nhập.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild className="w-full sm:w-auto" variant="outline">
              <Link to="/app/profile">
                Mở hồ sơ
                <ArrowRight aria-hidden="true" />
              </Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
