import {
  CheckCircle2,
  DatabaseZap,
  Layers3,
  Route,
  ShieldCheck,
} from 'lucide-react';

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';

const foundationItems = [
  {
    title: 'Ứng dụng và điều hướng',
    description: 'Vite, React, TypeScript và React Router đã được cấu hình.',
    icon: Route,
  },
  {
    title: 'Dữ liệu máy chủ',
    description: 'TanStack Query và Axios client dùng chung đã sẵn sàng.',
    icon: DatabaseZap,
  },
  {
    title: 'Giao diện nhất quán',
    description: 'Tailwind CSS và primitive theo shadcn/ui đã được thiết lập.',
    icon: Layers3,
  },
  {
    title: 'Ranh giới bảo mật',
    description:
      'Token và lỗi API được xử lý tập trung, không ghi dữ liệu nhạy cảm.',
    icon: ShieldCheck,
  },
] as const;

export function FoundationPage() {
  return (
    <div className="space-y-8">
      <header className="max-w-3xl">
        <div className="bg-card text-muted-foreground mb-4 inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-medium shadow-sm">
          <CheckCircle2
            aria-hidden="true"
            className="size-3.5 text-emerald-600"
          />
          Phase W1
        </div>
        <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
          Nền tảng frontend đã sẵn sàng
        </h1>
        <p className="text-muted-foreground mt-3 text-base leading-7">
          Shell responsive, provider, router và hạ tầng API đã được tách theo
          kiến trúc feature-oriented. Chưa có workflow nghiệp vụ nào được triển
          khai ở review gate này.
        </p>
      </header>

      <section aria-labelledby="foundation-heading">
        <h2 className="sr-only" id="foundation-heading">
          Các thành phần nền tảng
        </h2>
        <div className="grid gap-4 sm:grid-cols-2">
          {foundationItems.map((item) => {
            const Icon = item.icon;

            return (
              <Card key={item.title}>
                <CardHeader>
                  <div className="bg-primary/10 text-primary mb-2 flex size-10 items-center justify-center rounded-lg">
                    <Icon aria-hidden="true" className="size-5" />
                  </div>
                  <CardTitle>{item.title}</CardTitle>
                  <CardDescription className="leading-6">
                    {item.description}
                  </CardDescription>
                </CardHeader>
              </Card>
            );
          })}
        </div>
      </section>

      <Card>
        <CardHeader>
          <CardTitle>Ranh giới của W1</CardTitle>
          <CardDescription>
            Authentication, partner, contract và signing UI thuộc các phase tiếp
            theo và không được mô phỏng bằng dữ liệu giả tại đây.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground text-sm leading-6">
            API nguồn hiện tại:{' '}
            <code className="text-foreground font-mono">/api/v1</code>. Mọi tích
            hợp tiếp theo phải tiếp tục đối chiếu controller, DTO và Swagger của
            backend.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
