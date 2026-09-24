import {
  Bot,
  FileCheck2,
  FileClock,
  FilePenLine,
  History,
  PenLine,
  UserRound,
  UserRoundPlus,
} from 'lucide-react';

import { formatDateTime } from '@/lib/formatters/date';
import { cn } from '@/lib/utils';

import type { AuditLog } from '../types/audit-log';
import {
  getAuditActorLabel,
  getAuditLogPresentation,
} from '../utils/audit-log-presentation';

function getEventIcon(action: string) {
  if (action === 'CONTRACT_VERSION_CREATED') return FileClock;
  if (action.startsWith('APPENDIX_')) return FilePenLine;
  if (action === 'SIGNER_ADDED' || action === 'SIGNER_REMOVED')
    return UserRoundPlus;
  if (action === 'SIGNER_SIGNED') return PenLine;
  if (action === 'FINAL_SIGNED_ARTIFACT_CREATED') return FileCheck2;
  if (action === 'CONTRACT_AI_EXTRACTION_SAVED') return Bot;
  if (action.includes('SIGNING_STARTED')) return FileCheck2;
  if (action.startsWith('CONTRACT_')) return History;
  return UserRound;
}

export function ContractAuditTimeline({ logs }: { logs: AuditLog[] }) {
  return (
    <ol aria-label="Lịch sử hoạt động hợp đồng" className="space-y-0">
      {logs.map((log, index) => {
        const Icon = getEventIcon(log.action);
        const presentation = getAuditLogPresentation(log);
        const isLast = index === logs.length - 1;

        return (
          <li
            className="relative grid grid-cols-[2.75rem_minmax(0,1fr)] gap-3"
            key={log.id}
          >
            {!isLast ? (
              <span
                aria-hidden="true"
                className="bg-border absolute top-10 bottom-0 left-[1.35rem] w-px"
              />
            ) : null}
            <div
              className={cn(
                'bg-background text-primary relative z-10 flex size-11 items-center justify-center rounded-full border',
                log.actorType === 'SYSTEM' && 'text-muted-foreground',
              )}
            >
              <Icon aria-hidden="true" className="size-4.5" />
            </div>
            <article className="min-w-0 pt-0.5 pb-7">
              <div className="flex flex-col gap-1 sm:flex-row sm:items-start sm:justify-between">
                <h3 className="font-semibold">{presentation.title}</h3>
                <time
                  className="text-muted-foreground shrink-0 text-xs"
                  dateTime={log.createdAt}
                >
                  {formatDateTime(log.createdAt)}
                </time>
              </div>
              <p className="text-muted-foreground mt-1 text-sm leading-6">
                {presentation.description}
              </p>
              <p className="mt-2 text-xs">
                Thực hiện bởi{' '}
                <span className="font-medium">{getAuditActorLabel(log)}</span>
              </p>
            </article>
          </li>
        );
      })}
    </ol>
  );
}
