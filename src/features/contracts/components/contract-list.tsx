import { CalendarDays, Eye, FileText, Pencil, UsersRound } from 'lucide-react';
import { Link } from 'react-router-dom';

import { Button } from '@/components/ui/button';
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
      <div className="bg-card hidden overflow-hidden rounded-xl border lg:block">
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
                    className="text-foreground hover:text-primary block max-w-72 hover:underline"
                    to={`/app/contracts/${contract.id}`}
                  >
                    <span className="block font-mono text-xs font-semibold">
                      {contract.code}
                    </span>
                    <span className="mt-1 block truncate font-medium">
                      {contract.title}
                    </span>
                  </Link>
                </TableCell>
                <TableCell className="text-muted-foreground max-w-48 truncate">
                  {contract.partner?.name ?? 'Chưa chọn'}
                </TableCell>
                <TableCell>
                  <ContractStatusBadge status={contract.status} />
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
                    <Button
                      asChild
                      aria-label={`Xem ${contract.code}`}
                      size="icon"
                      variant="ghost"
                    >
                      <Link to={`/app/contracts/${contract.id}`}>
                        <Eye aria-hidden="true" />
                      </Link>
                    </Button>
                    {contract.status === 'DRAFT' ? (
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
      </div>

      <div className="grid gap-4 lg:hidden">
        {contracts.map((contract) => (
          <Card key={contract.id}>
            <CardHeader>
              <div className="flex items-start gap-3">
                <div className="bg-primary/10 text-primary flex size-10 shrink-0 items-center justify-center rounded-lg">
                  <FileText aria-hidden="true" className="size-5" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs font-semibold">
                      {contract.code}
                    </span>
                    <ContractStatusBadge status={contract.status} />
                  </div>
                  <CardTitle className="mt-2 truncate text-base">
                    {contract.title}
                  </CardTitle>
                  <CardDescription>
                    Cập nhật {formatDate(contract.updatedAt)}
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="text-muted-foreground grid gap-2 text-sm sm:grid-cols-2">
                <p className="flex items-center gap-2">
                  <UsersRound aria-hidden="true" className="size-4" />
                  <span className="truncate">
                    {contract.partner?.name ?? 'Chưa chọn đối tác'}
                  </span>
                </p>
                <p className="flex items-center gap-2">
                  <CalendarDays aria-hidden="true" className="size-4" />
                  <span>
                    {formatDateOnly(contract.effectiveDate)} –{' '}
                    {formatDateOnly(contract.expiryDate)}
                  </span>
                </p>
              </div>
              <div className="flex flex-wrap items-center justify-end gap-2 border-t pt-4">
                <Button asChild size="sm" variant="outline">
                  <Link to={`/app/contracts/${contract.id}`}>Xem</Link>
                </Button>
                {contract.status === 'DRAFT' ? (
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
