import { CalendarDays, ExternalLink, Eye, Files, Pencil } from 'lucide-react';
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

import type { Appendix } from '../types/appendix';
import { AppendixStatusBadge } from './appendix-status-badge';
import { DeleteAppendixDialog } from './delete-appendix-dialog';

interface AppendixListProps {
  appendices: Appendix[];
  contractId: string;
  contractAllowsAppendixChanges: boolean;
}

export function AppendixList({
  appendices,
  contractId,
  contractAllowsAppendixChanges,
}: AppendixListProps) {
  return (
    <>
      <DataTableSurface className="hidden lg:block">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Phụ lục</TableHead>
              <TableHead>Trạng thái</TableHead>
              <TableHead>Ngày hiệu lực</TableHead>
              <TableHead>SHA-256</TableHead>
              <TableHead>Cập nhật</TableHead>
              <TableHead className="text-right">Thao tác</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {appendices.map((appendix) => {
              const canChange =
                contractAllowsAppendixChanges &&
                appendix.status === 'DRAFT' &&
                !appendix.archivedAt;
              return (
                <TableRow key={appendix.id}>
                  <TableCell>
                    <Link
                      className="hover:text-primary block max-w-72 hover:underline"
                      to={`/app/contracts/${contractId}/appendices/${appendix.id}`}
                    >
                      <span className="block font-mono text-xs font-semibold">
                        {appendix.code}
                      </span>
                      <span className="mt-1 block truncate font-medium">
                        {appendix.title}
                      </span>
                    </Link>
                  </TableCell>
                  <TableCell>
                    <AppendixStatusBadge status={appendix.status} />
                    {appendix.archivedAt ? (
                      <Badge variant="secondary" className="ml-2">
                        Đã lưu trữ
                      </Badge>
                    ) : null}
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    {formatDateOnly(appendix.effectiveDate)}
                  </TableCell>
                  <TableCell>
                    <code className="bg-muted block max-w-48 truncate rounded px-2 py-1 text-xs">
                      {appendix.fileHash}
                    </code>
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    {formatDate(appendix.updatedAt)}
                  </TableCell>
                  <TableCell>
                    <div className="flex justify-end gap-1">
                      <Button
                        asChild
                        aria-label={`Mở file ${appendix.code}`}
                        size="icon"
                        variant="ghost"
                      >
                        <a
                          href={appendix.fileUrl}
                          rel="noreferrer"
                          target="_blank"
                        >
                          <ExternalLink aria-hidden="true" />
                        </a>
                      </Button>
                      <Button asChild size="sm" variant="outline">
                        <Link
                          to={`/app/contracts/${contractId}/appendices/${appendix.id}`}
                        >
                          <Eye aria-hidden="true" />
                          Chi tiết
                        </Link>
                      </Button>
                      {canChange ? (
                        <>
                          <Button
                            asChild
                            aria-label={`Sửa ${appendix.code}`}
                            size="icon"
                            variant="ghost"
                          >
                            <Link
                              to={`/app/contracts/${contractId}/appendices/${appendix.id}/edit`}
                            >
                              <Pencil aria-hidden="true" />
                            </Link>
                          </Button>
                          <DeleteAppendixDialog compact appendix={appendix} />
                        </>
                      ) : null}
                    </div>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </DataTableSurface>

      <div className="grid gap-4 lg:hidden">
        {appendices.map((appendix) => {
          const canChange =
            contractAllowsAppendixChanges &&
            appendix.status === 'DRAFT' &&
            !appendix.archivedAt;
          return (
            <Card
              className="hover:border-primary/20 overflow-hidden transition-[border-color,box-shadow] hover:shadow-[0_8px_30px_rgba(15,23,42,0.06)]"
              key={appendix.id}
            >
              <CardHeader>
                <div className="flex items-start gap-3">
                  <div className="bg-primary/10 text-primary ring-primary/10 flex size-11 shrink-0 items-center justify-center rounded-xl ring-1">
                    <Files aria-hidden="true" className="size-5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-semibold">
                        {appendix.code}
                      </span>
                      <AppendixStatusBadge status={appendix.status} />
                      {appendix.archivedAt ? (
                        <Badge variant="secondary">Đã lưu trữ</Badge>
                      ) : null}
                    </div>
                    <CardTitle className="mt-2 truncate text-base">
                      {appendix.title}
                    </CardTitle>
                    <CardDescription>
                      Cập nhật {formatDate(appendix.updatedAt)}
                    </CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="bg-surface-subtle/70 space-y-3 rounded-xl p-3.5">
                  <p className="text-muted-foreground flex items-center gap-2 text-sm">
                    <CalendarDays aria-hidden="true" className="size-4" />
                    Hiệu lực: {formatDateOnly(appendix.effectiveDate)}
                  </p>
                  <code className="bg-muted block truncate rounded-lg p-2 text-xs">
                    {appendix.fileHash}
                  </code>
                </div>
                <div className="border-border/70 flex flex-wrap justify-end gap-2 border-t pt-4">
                  <Button asChild className="mr-auto" size="sm">
                    <Link
                      to={`/app/contracts/${contractId}/appendices/${appendix.id}`}
                    >
                      Mở phụ lục
                    </Link>
                  </Button>
                  <Button asChild size="sm" variant="outline">
                    <a href={appendix.fileUrl} rel="noreferrer" target="_blank">
                      Mở file
                      <ExternalLink aria-hidden="true" />
                    </a>
                  </Button>
                  {canChange ? (
                    <>
                      <Button asChild size="sm" variant="outline">
                        <Link
                          to={`/app/contracts/${contractId}/appendices/${appendix.id}/edit`}
                        >
                          Sửa
                        </Link>
                      </Button>
                      <DeleteAppendixDialog compact appendix={appendix} />
                    </>
                  ) : null}
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </>
  );
}
