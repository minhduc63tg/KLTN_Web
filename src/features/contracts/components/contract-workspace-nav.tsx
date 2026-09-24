import {
  FileClock,
  Files,
  History,
  LayoutList,
  UsersRound,
} from 'lucide-react';
import { NavLink } from 'react-router-dom';

import { cn } from '@/lib/utils';

export function ContractWorkspaceNav({ contractId }: { contractId: string }) {
  const items = [
    {
      label: 'Tổng quan',
      to: `/app/contracts/${contractId}`,
      icon: LayoutList,
      end: true,
    },
    {
      label: 'Phiên bản',
      to: `/app/contracts/${contractId}/versions`,
      icon: FileClock,
      end: false,
    },
    {
      label: 'Phụ lục',
      to: `/app/contracts/${contractId}/appendices`,
      icon: Files,
      end: false,
    },
    {
      label: 'Người ký',
      to: `/app/contracts/${contractId}/signers`,
      icon: UsersRound,
      end: false,
    },
    {
      label: 'Lịch sử',
      to: `/app/contracts/${contractId}/audit`,
      icon: History,
      end: false,
    },
  ] as const;

  return (
    <nav
      aria-label="Không gian làm việc hợp đồng"
      className="bg-card flex gap-1 overflow-x-auto rounded-lg border p-1"
    >
      {items.map((item) => {
        const Icon = item.icon;
        return (
          <NavLink
            className={({ isActive }) =>
              cn(
                'text-muted-foreground hover:bg-accent hover:text-accent-foreground flex shrink-0 items-center gap-2 rounded-md px-3 py-2 text-sm font-medium',
                isActive && 'bg-accent text-accent-foreground',
              )
            }
            end={item.end}
            key={item.to}
            to={item.to}
          >
            <Icon aria-hidden="true" className="size-4" />
            {item.label}
          </NavLink>
        );
      })}
    </nav>
  );
}
