import { useQuery } from '@tanstack/react-query';
import {
  ArrowLeft,
  CalendarDays,
  Fingerprint,
  Info,
  Mail,
  Phone,
} from 'lucide-react';
import { Link, useParams } from 'react-router-dom';

import { ErrorState } from '@/components/common/error-state';
import { PageSkeleton } from '@/components/common/loading-state';
import { PageHeader } from '@/components/common/page-header';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { getAdminUser } from '@/features/admin-users/api/admin-user-api';
import { adminUserKeys } from '@/features/admin-users/api/admin-user-keys';
import { AccountRoleBadge } from '@/features/admin-users/components/account-role-badge';
import { UpdateAccountRoleDialog } from '@/features/admin-users/components/update-account-role-dialog';
import { getAdminUserErrorMessage } from '@/features/admin-users/utils/admin-user-error-message';
import { useAuth } from '@/features/auth/hooks/use-auth';
import { formatDateTime } from '@/lib/formatters/date';

function AdminUserDetail({ userId }: { userId: string }) {
  const { user: currentUser } = useAuth();
  const userQuery = useQuery({
    queryKey: adminUserKeys.detail(userId),
    queryFn: () => getAdminUser(userId),
  });

  if (userQuery.isPending) {
    return <PageSkeleton />;
  }

  if (userQuery.isError) {
    return (
      <ErrorState
        message={getAdminUserErrorMessage(
          userQuery.error,
          'Không thể tải thông tin người dùng.',
        )}
        onRetry={() => void userQuery.refetch()}
      />
    );
  }

  const user = userQuery.data;
  const isCurrentUser = user.id === currentUser?.id;

  return (
    <div className="space-y-6">
      <PageHeader
        actions={
          isCurrentUser ? undefined : <UpdateAccountRoleDialog user={user} />
        }
        description={`Cập nhật lần cuối ${formatDateTime(user.updatedAt)}`}
        title={user.fullName}
      />

      <Button asChild variant="ghost">
        <Link to="/app/admin/users">
          <ArrowLeft aria-hidden="true" />
          Danh sách người dùng
        </Link>
      </Button>

      {isCurrentUser ? (
        <Alert>
          <Info aria-hidden="true" className="mb-2 size-4" />
          <AlertTitle>Đây là tài khoản đang đăng nhập</AlertTitle>
          <AlertDescription>
            Backend không cho phép quản trị viên tự thay đổi vai trò của chính
            mình. Hãy dùng một tài khoản quản trị khác nếu cần cập nhật.
          </AlertDescription>
        </Alert>
      ) : null}

      <Card>
        <CardHeader>
          <CardTitle>Thông tin tài khoản</CardTitle>
          <CardDescription>
            Dữ liệu tài khoản công khai dành cho chức năng quản trị.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2">
          <div className="bg-muted/60 rounded-lg p-4">
            <p className="text-muted-foreground flex items-center gap-2 text-xs font-medium">
              <Mail aria-hidden="true" className="size-4" />
              Email
            </p>
            <p className="mt-2 text-sm font-medium break-all">{user.email}</p>
          </div>
          <div className="bg-muted/60 rounded-lg p-4">
            <p className="text-muted-foreground flex items-center gap-2 text-xs font-medium">
              <Phone aria-hidden="true" className="size-4" />
              Số điện thoại
            </p>
            <p className="mt-2 text-sm font-medium">
              {user.phone ?? 'Chưa cung cấp'}
            </p>
          </div>
          <div className="bg-muted/60 rounded-lg p-4">
            <p className="text-muted-foreground flex items-center gap-2 text-xs font-medium">
              <Fingerprint aria-hidden="true" className="size-4" />
              Vai trò tài khoản
            </p>
            <div className="mt-2">
              <AccountRoleBadge role={user.role} />
            </div>
          </div>
          <div className="bg-muted/60 rounded-lg p-4">
            <p className="text-muted-foreground flex items-center gap-2 text-xs font-medium">
              <CalendarDays aria-hidden="true" className="size-4" />
              Ngày tạo
            </p>
            <p className="mt-2 text-sm font-medium">
              {formatDateTime(user.createdAt)}
            </p>
          </div>
          <div className="bg-muted/60 rounded-lg p-4 sm:col-span-2">
            <p className="text-muted-foreground text-xs font-medium">
              ID người dùng
            </p>
            <p className="mt-2 font-mono text-sm break-all">{user.id}</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

export function AdminUserDetailPage() {
  const { userId } = useParams();

  if (!userId) {
    return <ErrorState message="Đường dẫn người dùng không hợp lệ." />;
  }

  return <AdminUserDetail userId={userId} />;
}
