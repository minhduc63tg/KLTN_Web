import { Outlet } from 'react-router-dom';

import { Brand } from '@/components/layout/brand';

export function AuthLayout() {
  return (
    <div className="bg-muted/30 grid min-h-screen lg:grid-cols-[minmax(0,1fr)_minmax(28rem,0.8fr)]">
      <section className="hidden bg-slate-950 p-12 text-slate-50 lg:flex lg:flex-col lg:justify-between">
        <Brand className="[&_span]:text-slate-50" />
        <div className="max-w-xl">
          <p className="text-sm font-medium tracking-[0.2em] text-blue-300 uppercase">
            Electronic contracts
          </p>
          <h1 className="mt-5 text-4xl leading-tight font-semibold tracking-tight">
            Quản lý tài liệu rõ ràng, an toàn và nhất quán.
          </h1>
          <p className="mt-5 max-w-lg text-base leading-7 text-slate-300">
            Giao diện web được xây dựng quanh API NestJS hiện có và giữ backend
            làm nguồn dữ liệu có thẩm quyền.
          </p>
        </div>
        <p className="text-xs text-slate-400">ContractHub · Web application</p>
      </section>

      <main className="flex min-h-screen flex-col">
        <div className="bg-background border-b px-5 py-4 lg:hidden">
          <Brand />
        </div>
        <div className="flex flex-1 items-center justify-center p-5 sm:p-8">
          <div className="w-full max-w-md">
            <Outlet />
          </div>
        </div>
      </main>
    </div>
  );
}
