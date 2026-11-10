import {
  Archive,
  ArrowRight,
  CalendarClock,
  CalendarDays,
  CalendarX2,
  Eye,
  Pencil,
} from 'lucide-react';
import { Link } from 'react-router-dom';

import { DataTableSurface } from '@/components/common/data-table-surface';
import { EntityAvatar } from '@/components/common/entity-avatar';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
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
import { formatDate, formatDateOnly } from '@/lib/formatters/date';
import { toneIconBoxClass, toneTextClass } from '@/lib/status-tone';
import { cn } from '@/lib/utils';

import type { Contract } from '../types/contract';
import {
  expiryStateTone,
  getContractExpiryState,
} from '../utils/contract-expiry';
import { getContractStatusPresentation } from '../utils/contract-status';
import { ContractStatusBadge } from './contract-status-badge';
import { DeleteContractDialog } from './delete-contract-dialog';

function ContractStatusIcon({
  contract,
  className,
}: {
  contract: Contract;
  className: string;
}) {
  const presentation = getContractStatusPresentation(contract.status);
  const Icon = presentation.icon;
  return (
    <div
      aria-hidden="true"
      className={cn(
        'flex shrink-0 items-center justify-center rounded-xl ring-1',
        toneIconBoxClass[presentation.tone],
        className,
      )}
    >
      <Icon className="size-4" />
    </div>
  );
}

function ExpiryDate({ contract }: { contract: Contract }) {
  const state = getContractExpiryState(contract.expiryDate, contract.status);
  const label = formatDateOnly(contract.expiryDate);
  if (!state) {
    return <span className="text-muted-foreground">{label}</span>;
  }
  const Icon = state === 'expired' ? CalendarX2 : CalendarClock;
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 font-medium',
        toneTextClass[expiryStateTone[state]],
      )}
      title={state === 'expired' ? 'Đã quá hạn' : 'Sắp hết hạn trong 30 ngày'}
    >
      <Icon aria-hidden="true" className="size-4" />
      {label}
      <span className="sr-only">
        {state === 'expired' ? ' (đã quá hạn)' : ' (sắp hết hạn)'}
      </span>
    </span>
  );
}

function PartnerName({ contract }: { contract: Contract }) {
  if (!contract.partner) {
    return <span className="text-muted-foreground italic">Chưa chọn</span>;
  }
  return (
    <span className="flex min-w-0 items-center gap-2">
      <EntityAvatar
        className="size-7 text-[0.625rem]"
        name={contract.partner.name}
      />
      <span className="truncate">{contract.partner.name}</span>
    </span>
  );
}

export function ContractList({ contracts }: { contracts: Contract[] }) {
  return (
    <>
      <DataTableSurface className="hidden lg:block">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Hợp đồng</TableHead>
              <TableHead>Đối tác</TableHead>
              <TableHead>Trạng thái</TableHead>
              <TableHead>Hiệu lực</TableHead>
              <TableHead>Hết hạn</TableHead>
              <TableHead>Cập nhật</TableHead>
              <TableHead className="text-right">Thao tác</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {contracts.map((contract) => (
              <TableRow key={contract.id}>
                <TableCell>
                  <Link
                    className="text-foreground hover:text-primary flex max-w-80 items-center gap-3 rounded-sm"
                    to={`/app/contracts/${contract.id}`}
                  >
                    <ContractStatusIcon
                      className="size-9"
                      contract={contract}
                    />
                    <span className="min-w-0">
                      <span className="text-primary block font-mono text-xs font-bold tracking-wide">
                        {contract.code}
                      </span>
                      <span className="mt-1.5 block truncate font-semibold">
                        {contract.title}
                      </span>
                    </span>
                  </Link>
                </TableCell>
                <TableCell className="max-w-56">
                  <PartnerName contract={contract} />
                </TableCell>
                <TableCell>
                  <ContractStatusBadge status={contract.status} />
                  {contract.archivedAt ? (
                    <Badge variant="secondary" className="ml-2">
                      <Archive aria-hidden="true" />
                      Đã lưu trữ
                    </Badge>
                  ) : null}
                </TableCell>
                <TableCell className="text-muted-foreground">
                  {formatDateOnly(contract.effectiveDate)}
                </TableCell>
                <TableCell className="whitespace-nowrap">
                  <ExpiryDate contract={contract} />
                </TableCell>
                <TableCell className="text-muted-foreground">
                  {formatDate(contract.updatedAt)}
                </TableCell>
                <TableCell>
                  <div className="flex justify-end gap-1">
                    <Button asChild size="sm" variant="outline">
                      <Link to={`/app/contracts/${contract.id}`}>
                        <Eye aria-hidden="true" />
                        Xem
                      </Link>
                    </Button>
                    {contract.status === 'DRAFT' && !contract.archivedAt ? (
                      <>
                        <Button
                          asChild
                          aria-label={`Sửa ${contract.code}`}
                          size="icon"
                          variant="ghost"
                        >
                          <Link to={`/app/contracts/${contract.id}/edit`}>
                            <Pencil aria-hidden="true" />
                          </Link>
                        </Button>
                        <DeleteContractDialog compact contract={contract} />
                      </>
                    ) : null}
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </DataTableSurface>

      <div className="grid gap-4 lg:hidden">
        {contracts.map((contract) => (
          <Card
            className="hover:border-primary/20 overflow-hidden transition-[border-color,box-shadow] hover:shadow-[0_8px_30px_rgba(15,23,42,0.06)]"
            key={contract.id}
          >
            <CardHeader>
              <div className="flex items-start gap-3">
                <ContractStatusIcon className="size-11" contract={contract} />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-primary font-mono text-xs font-bold tracking-wide">
                      {contract.code}
                    </span>
                    <ContractStatusBadge status={contract.status} />
                    {contract.archivedAt ? (
                      <Badge variant="secondary">
                        <Archive aria-hidden="true" />
                        Đã lưu trữ
                      </Badge>
                    ) : null}
                  </div>
                  <CardTitle className="mt-2 text-base">
                    <Link
                      className="hover:text-primary rounded-sm transition-colors"
                      to={`/app/contracts/${contract.id}`}
                    >
                      {contract.title}
                    </Link>
                  </CardTitle>
                  <CardDescription>
                    Cập nhật {formatDate(contract.updatedAt)}
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="bg-surface-subtle/70 text-muted-foreground grid gap-3 rounded-xl p-3.5 text-sm sm:grid-cols-2">
                <div className="min-w-0">
                  <PartnerName contract={contract} />
                </div>
                <p className="flex flex-wrap items-center gap-2 sm:justify-end">
                  <CalendarDays aria-hidden="true" className="size-4" />
                  <span>{formatDateOnly(contract.effectiveDate)} –</span>
                  <ExpiryDate contract={contract} />
                </p>
              </div>
              <div className="border-border/70 flex flex-wrap items-center justify-end gap-2 border-t pt-4">
                <Button asChild className="mr-auto" size="sm">
                  <Link to={`/app/contracts/${contract.id}`}>
                    Mở hợp đồng
                    <ArrowRight aria-hidden="true" />
                  </Link>
                </Button>
                {contract.status === 'DRAFT' && !contract.archivedAt ? (
                  <>
                    <Button asChild size="sm" variant="outline">
                      <Link to={`/app/contracts/${contract.id}/edit`}>Sửa</Link>
                    </Button>
                    <DeleteContractDialog compact contract={contract} />
                  </>
                ) : null}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </>
  );
}
