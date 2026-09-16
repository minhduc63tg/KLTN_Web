import { Check, FileText, FileUp } from 'lucide-react';

const steps = [
  { number: 1, label: 'Thông tin hợp đồng', icon: FileText },
  { number: 2, label: 'Tải tài liệu', icon: FileUp },
] as const;

export function ContractCreationSteps({ currentStep }: { currentStep: 1 | 2 }) {
  return (
    <ol aria-label="Tiến trình tạo hợp đồng" className="grid grid-cols-2 gap-2">
      {steps.map((step) => {
        const complete = step.number < currentStep;
        const current = step.number === currentStep;
        const Icon = complete ? Check : step.icon;

        return (
          <li
            aria-current={current ? 'step' : undefined}
            className={
              current
                ? 'border-primary/30 bg-primary/10 text-primary flex items-center gap-3 rounded-xl border px-4 py-3 text-sm font-semibold'
                : complete
                  ? 'border-success/20 bg-success-soft text-success-foreground flex items-center gap-3 rounded-xl border px-4 py-3 text-sm font-medium'
                  : 'border-border/70 text-muted-foreground flex items-center gap-3 rounded-xl border px-4 py-3 text-sm'
            }
            key={step.number}
          >
            <Icon aria-hidden="true" className="size-5 shrink-0" />
            <span>
              <span className="block text-xs opacity-75">
                Bước {step.number}/2
              </span>
              {step.label}
            </span>
          </li>
        );
      })}
    </ol>
  );
}
