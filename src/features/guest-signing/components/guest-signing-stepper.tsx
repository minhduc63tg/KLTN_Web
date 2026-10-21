import {
  Check,
  FileCheck2,
  FileSignature,
  KeyRound,
  ShieldCheck,
} from 'lucide-react';

interface GuestSigningStepperProps {
  currentStep: 1 | 2 | 3 | 4;
}

const steps = [
  { step: 1, label: 'Lời mời', icon: KeyRound },
  { step: 2, label: 'Xác minh', icon: ShieldCheck },
  { step: 3, label: 'Xem và xử lý', icon: FileSignature },
  { step: 4, label: 'Kết quả', icon: FileCheck2 },
] as const;

export function GuestSigningStepper({ currentStep }: GuestSigningStepperProps) {
  return (
    <ol
      aria-label="Tiến trình ký dành cho khách"
      className="grid grid-cols-4 gap-1.5 sm:gap-2"
    >
      {steps.map((item) => {
        const complete = currentStep > item.step;
        const current = currentStep === item.step;
        const Icon = complete ? Check : item.icon;

        return (
          <li
            aria-current={current ? 'step' : undefined}
            className={
              current
                ? 'border-primary/25 bg-primary/10 text-primary rounded-xl border px-1.5 py-2.5 text-center text-[0.6875rem] font-semibold sm:px-3 sm:text-xs'
                : complete
                  ? 'border-success/20 bg-success-soft text-success-foreground rounded-xl border px-1.5 py-2.5 text-center text-[0.6875rem] font-medium sm:px-3 sm:text-xs'
                  : 'border-border/70 text-muted-foreground rounded-xl border px-1.5 py-2.5 text-center text-[0.6875rem] sm:px-3 sm:text-xs'
            }
            key={item.step}
          >
            <Icon aria-hidden="true" className="mx-auto mb-1 size-4" />
            {item.label}
          </li>
        );
      })}
    </ol>
  );
}
