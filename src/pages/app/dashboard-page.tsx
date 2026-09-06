import {
  ArrowRight,
  ArrowUpRight,
  Building2,
  FilePlus2,
  FileSignature,
  FileText,
  Hash,
  ShieldCheck,
  UserRound,
} from 'lucide-react';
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

const workspaceLinks = [
  {
    title: 'Quản lý hợp đồng',
    description: 'Tìm kiếm, theo dõi trạng thái và mở không gian tài liệu.',
    href: '/app/contracts',
    icon: FileText,
    label: 'Mở danh sách',
  },
  {
    title: 'Tài liệu cần ký',
    description: 'Kiểm tra các lượt ký được giao trực tiếp cho tài khoản.',
    href: '/app/signing',
    icon: FileSignature,
    label: 'Kiểm tra ngay',
  },
  {
    title: 'Danh bạ đối tác',
    description: 'Quản lý thông tin các bên dùng trong hợp đồng.',
    href: '/app/partners',
    icon: Building2,
    label: 'Xem đối tác',
  },
] as const;

export function DashboardPage() {
  const { user } = useAuth();

  return (
    <div className="space-y-7 lg:space-y-8">
      <PageHeader
        actions={
          <Button asChild className="w-full sm:w-auto">
            <Link to="/app/contracts/new">
              <FilePlus2 aria-hidden="true" />
              Tạo hợp đồng
            </Link>
          </Button>
        }
        description="Theo dõi công việc và bắt đầu nhanh các thao tác thường dùng."
        eyebrow="Không gian làm việc"
        title={`Xin chào${user?.fullName ? `, ${user.fullName}` : ''}`}
      />

      <section
        aria-labelledby="dashboard-start-title"
        className="from-primary relative overflow-hidden rounded-2xl bg-gradient-to-br to-blue-700 px-5 py-6 text-white shadow-[0_18px_50px_rgba(37,99,235,0.2)] sm:px-7 sm:py-8"
      >
        <div
          aria-hidden="true"
          className="absolute -top-20 -right-12 size-56 rounded-full bg-white/10 blur-2xl"
        />
        <div className="relative flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div className="max-w-2xl">
            <Badge className="border-white/15 bg-white/10 text-white">
              <ShieldCheck aria-hidden="true" />
              Không gian được bảo vệ
            </Badge>
            <h2
              className="mt-4 text-2xl font-semibold tracking-[-0.025em] sm:text-3xl"
              id="dashboard-start-title"
            >
              Bắt đầu từ hợp đồng quan trọng nhất
            </h2>
            <p className="mt-3 max-w-xl text-sm leading-6 text-blue-100 sm:text-base">
              Tạo bản nháp mới, thêm tài liệu và chuẩn bị danh sách người ký
              theo đúng quy trình của bạn.
            </p>
          </div>
          <Button
            asChild
            className="w-full border-white/20 bg-white text-blue-700 hover:bg-blue-50 md:w-auto"
            size="lg"
          >
            <Link to="/app/contracts/new">
              Tạo hợp đồng mới
              <ArrowRight aria-hidden="true" />
            </Link>
          </Button>
        </div>
      </section>

      <section aria-labelledby="workspace-title">
        <div className="mb-4 flex items-end justify-between gap-4">
          <div>
            <h2
              className="text-lg font-semibold tracking-[-0.015em]"
              id="workspace-title"
            >
              Tiếp tục công việc
            </h2>
            <p className="text-muted-foreground mt-1 text-sm">
              Truy cập nhanh các khu vực bạn sử dụng thường xuyên.
            </p>
          </div>
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          {workspaceLinks.map((item) => {
            const Icon = item.icon;
            return (
              <Card
                className="group hover:border-primary/20 transition-[border-color,box-shadow,transform] hover:-translate-y-0.5 hover:shadow-[0_8px_30px_rgba(15,23,42,0.07)]"
                key={item.href}
              >
                <CardHeader>
                  <div className="bg-primary/9 text-primary ring-primary/10 mb-2 flex size-11 items-center justify-center rounded-xl ring-1 transition-transform group-hover:scale-105">
                    <Icon aria-hidden="true" className="size-5" />
                  </div>
                  <CardTitle>{item.title}</CardTitle>
                  <CardDescription>{item.description}</CardDescription>
                </CardHeader>
                <CardContent className="mt-auto">
                  <Button asChild variant="link">
                    <Link to={item.href}>
                      {item.label}
                      <ArrowUpRight aria-hidden="true" />
                    </Link>
                  </Button>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </section>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(18rem,0.42fr)]">
        <Card className="bg-surface-subtle/45 shadow-none">
          <CardHeader className="sm:flex sm:flex-row sm:items-start sm:justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Hash aria-hidden="true" className="text-primary size-5" />
                Kiểm tra mã hash tài liệu
              </CardTitle>
              <CardDescription className="mt-1">
                Tính SHA-256 cho PDF, PNG hoặc JPEG trước khi dùng metadata tài
                liệu.
              </CardDescription>
            </div>
            <Button asChild className="mt-4 sm:mt-0" variant="outline">
              <Link to="/app/hashing">
                Tính hash
                <ArrowRight aria-hidden="true" />
              </Link>
            </Button>
          </CardHeader>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex items-center gap-3">
              <div className="bg-secondary text-primary flex size-10 items-center justify-center rounded-xl">
                <UserRound aria-hidden="true" className="size-5" />
              </div>
              <div className="min-w-0">
                <CardTitle className="truncate text-base">
                  {user?.fullName}
                </CardTitle>
                <CardDescription className="truncate">
                  {user?.role === 'ADMIN' ? 'Quản trị viên' : 'Người dùng'}
                </CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <Button asChild className="w-full" variant="outline">
              <Link to="/app/profile">
                Quản lý hồ sơ
                <ArrowRight aria-hidden="true" />
              </Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
