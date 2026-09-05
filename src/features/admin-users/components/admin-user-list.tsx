import { CalendarDays, Eye, Mail, Phone, UserRound } from 'lucide-react';
import { Link } from 'react-router-dom';

import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { formatDate } from '@/lib/formatters/date';

import type { AdminUser } from '../types/admin-user';
import { AccountRoleBadge } from './account-role-badge';

export function AdminUserList({ users }: { users: AdminUser[] }) {
  return (
    <>
      <div className="bg-card hidden overflow-hidden rounded-xl border md:block">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Người dùng</TableHead>
              <TableHead>Liên hệ</TableHead>
              <TableHead>Vai trò tài khoản</TableHead>
              <TableHead>Ngày tạo</TableHead>
              <TableHead className="text-right">Thao tác</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {users.map((user) => (
              <TableRow key={user.id}>
                <TableCell>
                  <Link
                    className="text-foreground hover:text-primary font-medium hover:underline"
                    to={`/app/admin/users/${user.id}`}
                  >
                    {user.fullName}
                  </Link>
                </TableCell>
                <TableCell>
                  <div className="text-muted-foreground space-y-1">
                    <p className="break-all">{user.email}</p>
                    <p>{user.phone ?? 'Chưa có số điện thoại'}</p>
                  </div>
                </TableCell>
                <TableCell>
                  <AccountRoleBadge role={user.role} />
                </TableCell>
                <TableCell className="text-muted-foreground">
                  {formatDate(user.createdAt)}
                </TableCell>
                <TableCell className="text-right">
                  <Button
                    asChild
                    aria-label={`Xem ${user.fullName}`}
                    size="icon"
                    variant="ghost"
                  >
                    <Link to={`/app/admin/users/${user.id}`}>
                      <Eye aria-hidden="true" />
                    </Link>
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <div className="grid gap-4 md:hidden">
        {users.map((user) => (
          <Card key={user.id}>
            <CardHeader>
              <div className="flex items-start gap-3">
                <div className="bg-primary/10 text-primary flex size-10 shrink-0 items-center justify-center rounded-lg">
                  <UserRound aria-hidden="true" className="size-5" />
                </div>
                <div className="min-w-0 space-y-1">
                  <CardTitle className="truncate text-base">
                    {user.fullName}
                  </CardTitle>
                  <CardDescription className="break-all">
                    {user.email}
                  </CardDescription>
                  <AccountRoleBadge role={user.role} />
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="text-muted-foreground space-y-2 text-sm">
                <p className="flex items-start gap-2">
                  <Mail aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
                  <span className="break-all">{user.email}</span>
                </p>
                <p className="flex items-start gap-2">
                  <Phone
                    aria-hidden="true"
                    className="mt-0.5 size-4 shrink-0"
                  />
                  <span>{user.phone ?? 'Chưa có số điện thoại'}</span>
                </p>
                <p className="flex items-start gap-2">
                  <CalendarDays
                    aria-hidden="true"
                    className="mt-0.5 size-4 shrink-0"
                  />
                  <span>Tạo {formatDate(user.createdAt)}</span>
                </p>
              </div>
              <div className="flex justify-end border-t pt-4">
                <Button asChild size="sm" variant="outline">
                  <Link to={`/app/admin/users/${user.id}`}>Xem chi tiết</Link>
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </>
  );
}
