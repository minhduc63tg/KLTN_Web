import { FileClock, ShieldCheck, Workflow } from 'lucide-react';
import { Outlet } from 'react-router-dom';

import { Brand } from '@/components/layout/brand';

export function AuthLayout() {
  const highlights = [
    {
      icon: Workflow,
      title: 'Quy trình liền mạch',
      description: 'Theo dõi hợp đồng, phụ lục và người ký tại một nơi.',
    },
    {
      icon: FileClock,
      title: 'Phiên bản rõ ràng',
      description: 'Quản lý lịch sử tài liệu và mã hash nhất quán.',
    },
    {
      icon: ShieldCheck,
      title: 'Ký kết tin cậy',
      description: 'Hỗ trợ tài khoản nội bộ và người ký khách qua OTP.',
    },
  ] as const;

  return (
    <div className="bg-background grid min-h-screen lg:grid-cols-[minmax(0,1.08fr)_minmax(28rem,0.92fr)]">
      <a
        className="bg-background text-foreground focus-visible:ring-ring fixed top-3 left-3 z-50 -translate-y-20 rounded-md px-4 py-2 text-sm font-medium shadow-lg transition-transform focus:translate-y-0 focus-visible:ring-2"
        href="#auth-content"
      >
        Bỏ qua phần giới thiệu
      </a>
      <section className="bg-sidebar relative hidden overflow-hidden p-10 text-slate-50 lg:flex lg:flex-col lg:justify-between xl:p-14">
        <div
          aria-hidden="true"
          className="absolute -top-32 -right-24 size-[28rem] rounded-full bg-blue-500/20 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="absolute bottom-[-12rem] left-[-8rem] size-[26rem] rounded-full bg-cyan-400/10 blur-3xl"
        />
        <Brand className="relative [&_span_span:last-child]:text-slate-400" />
        <div className="relative max-w-xl py-12">
          <p className="text-sm font-semibold tracking-[0.18em] text-blue-300 uppercase">
            Không gian hợp đồng số
          </p>
          <h1 className="mt-5 text-4xl leading-[1.15] font-semibold tracking-[-0.035em] xl:text-5xl">
            Mọi hợp đồng, một quy trình rõ ràng.
          </h1>
          <p className="mt-5 max-w-lg text-base leading-7 text-slate-300 xl:text-lg">
            Tạo, quản lý phiên bản và theo dõi tiến trình ký tài liệu trong một
            không gian làm việc tập trung.
          </p>
          <div className="mt-10 grid gap-5 xl:grid-cols-3">
            {highlights.map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.title}>
                  <div className="mb-3 flex size-9 items-center justify-center rounded-lg bg-white/8 ring-1 ring-white/10">
                    <Icon aria-hidden="true" className="size-4 text-blue-300" />
                  </div>
                  <h2 className="text-sm font-semibold">{item.title}</h2>
                  <p className="mt-1.5 text-xs leading-5 text-slate-400">
                    {item.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
        <p className="relative text-xs text-slate-500">
          ContractHub · Quản lý hợp đồng điện tử
        </p>
      </section>

      <main
        className="flex min-h-screen flex-col"
        id="auth-content"
        tabIndex={-1}
      >
        <div className="bg-surface border-b px-5 py-4 lg:hidden">
          <Brand />
        </div>
        <div className="relative flex flex-1 items-center justify-center overflow-hidden p-5 sm:p-8 lg:p-12">
          <div
            aria-hidden="true"
            className="bg-primary/5 absolute top-[-10rem] right-[-8rem] size-80 rounded-full blur-3xl"
          />
          <div className="w-full max-w-md">
            <Outlet />
          </div>
        </div>
      </main>
    </div>
  );
}
