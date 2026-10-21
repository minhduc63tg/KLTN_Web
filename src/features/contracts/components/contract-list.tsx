import {
  ArrowRight,
  CalendarDays,
  Eye,
  FileText,
  Pencil,
  UsersRound,
} from 'lucide-react';
import { Link } from 'react-router-dom';

import { DataTableSurface } from '@/components/common/data-table-surface';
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

import type { Contract } from '../types/contract';
import { ContractStatusBadge } from './contract-status-badge';
import { DeleteContractDialog } from './delete-contract-dialog';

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
                    className="text-foreground hover:text-primary block max-w-72 rounded-sm"
                    to={`/app/contracts/${contract.id}`}
                  >
                    <span className="text-primary block font-mono text-xs font-bold tracking-wide">
                      {contract.code}
                    </span>
                    <span className="mt-1.5 block truncate font-semibold">
                      {contract.title}
                    </span>
                  </Link>
                </TableCell>
                <TableCell className="text-muted-foreground max-w-48 truncate">
                  {contract.partner?.name ?? 'Chưa chọn'}
                </TableCell>
                <TableCell>
                  <ContractStatusBadge status={contract.status} />
                  {contract.archivedAt ? (
                    <Badge variant="secondary" className="ml-2">
                      Đã lưu trữ
                    </Badge>
                  ) : null}
                </TableCell>
                <TableCell className="text-muted-foreground">
                  {formatDateOnly(contract.effectiveDate)}
                </TableCell>
                <TableCell className="text-muted-foreground">
                  {formatDateOnly(contract.expiryDate)}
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
                <div className="bg-primary/10 text-primary ring-primary/10 flex size-11 shrink-0 items-center justify-center rounded-xl ring-1">
                  <FileText aria-hidden="true" className="size-5" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-primary font-mono text-xs font-bold tracking-wide">
                      {contract.code}
                    </span>
                    <ContractStatusBadge status={contract.status} />
                    {contract.archivedAt ? (
                      <Badge variant="secondary">Đã lưu trữ</Badge>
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
                <p className="flex min-w-0 items-center gap-2">
                  <UsersRound aria-hidden="true" className="size-4" />
                  <span className="truncate">
                    {contract.partner?.name ?? 'Chưa chọn đối tác'}
                  </span>
                </p>
                <p className="flex items-center gap-2 sm:justify-end">
                  <CalendarDays aria-hidden="true" className="size-4" />
                  <span>
                    {formatDateOnly(contract.effectiveDate)} –{' '}
                    {formatDateOnly(contract.expiryDate)}
                  </span>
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
