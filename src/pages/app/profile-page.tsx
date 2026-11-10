import { Mail, Phone, ShieldCheck, UserRound } from 'lucide-react';

import { ErrorState } from '@/components/common/error-state';
import { PageHeader } from '@/components/common/page-header';
import { Badge } from '@/components/ui/badge';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { ChangePasswordForm } from '@/features/auth/components/change-password-form';
import { SessionActions } from '@/features/auth/components/session-actions';
import { useAuth } from '@/features/auth/hooks/use-auth';
import { getAccountRoleLabel } from '@/features/admin-users/utils/account-role';
import { AvatarManager } from '@/features/users/components/avatar-manager';
import { ProfileForm } from '@/features/users/components/profile-form';
import { formatDate } from '@/lib/formatters/date';

export function ProfilePage() {
  const { user } = useAuth();

  if (!user) {
    return (
      <ErrorState message="Không tìm thấy dữ liệu hồ sơ trong phiên hiện tại." />
    );
  }

  return (
    <div className="space-y-8">
      <PageHeader
        description="Quản lý thông tin cá nhân, mật khẩu và các phiên đăng nhập của bạn."
        title="Hồ sơ tài khoản"
      />

      <Card>
        <CardHeader className="gap-5 sm:flex sm:flex-row sm:items-start sm:justify-between">
          <div className="space-y-4">
            <AvatarManager user={user} />
            <div>
              <CardTitle>{user.fullName}</CardTitle>
              <CardDescription>
                Thành viên từ {formatDate(user.createdAt)}
              </CardDescription>
            </div>
          </div>
          <Badge className="mt-3 sm:mt-0" variant="secondary">
            <ShieldCheck aria-hidden="true" />
            {getAccountRoleLabel(user.role)}
          </Badge>
        </CardHeader>
        <CardContent className="grid gap-4 text-sm sm:grid-cols-2 lg:grid-cols-3">
          <div className="bg-muted/60 flex items-center gap-3 rounded-lg px-4 py-3">
            <UserRound
              aria-hidden="true"
              className="text-muted-foreground size-4"
            />
            <span className="truncate">{user.fullName}</span>
          </div>
          <div className="bg-muted/60 flex items-center gap-3 rounded-lg px-4 py-3">
            <Mail aria-hidden="true" className="text-muted-foreground size-4" />
            <span className="truncate">{user.email}</span>
          </div>
          <div className="bg-muted/60 flex items-center gap-3 rounded-lg px-4 py-3">
            <Phone
              aria-hidden="true"
              className="text-muted-foreground size-4"
            />
            <span>{user.phone ?? 'Chưa cung cấp'}</span>
          </div>
        </CardContent>
      </Card>

      <div className="grid items-start gap-6 xl:grid-cols-2">
        <ProfileForm user={user} />
        <ChangePasswordForm />
      </div>

      <SessionActions />
    </div>
  );
}
