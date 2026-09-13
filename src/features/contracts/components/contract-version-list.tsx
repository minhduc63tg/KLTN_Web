import { ExternalLink, FileClock, LockKeyhole } from 'lucide-react';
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
import { formatDate } from '@/lib/formatters/date';

import type { ContractVersion } from '../types/contract-version';

interface ContractVersionListProps {
  contractId: string;
  signingVersionId: string | null;
  versions: ContractVersion[];
}

export function ContractVersionList({
  contractId,
  signingVersionId,
  versions,
}: ContractVersionListProps) {
  return (
    <>
      <DataTableSurface className="hidden md:block">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Phiên bản</TableHead>
              <TableHead>Ghi chú</TableHead>
              <TableHead>SHA-256</TableHead>
              <TableHead>Ngày tạo</TableHead>
              <TableHead className="text-right">Thao tác</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {versions.map((version) => (
              <TableRow key={version.id}>
                <TableCell>
                  <div className="flex flex-wrap items-center gap-2">
                    <Link
                      className="hover:text-primary font-semibold hover:underline"
                      to={`/app/contracts/${contractId}/versions/${version.id}`}
                    >
                      Phiên bản {version.versionNumber}
                    </Link>
                    {version.id === signingVersionId ? (
                      <Badge variant="info">
                        <LockKeyhole aria-hidden="true" className="size-3" />
                        Phiên bản ký
                      </Badge>
                    ) : null}
                  </div>
                </TableCell>
                <TableCell className="text-muted-foreground max-w-64 truncate">
                  {version.changeNote ?? 'Không có ghi chú'}
                </TableCell>
                <TableCell>
                  <code className="bg-muted block max-w-56 truncate rounded px-2 py-1 text-xs">
                    {version.fileHash}
                  </code>
                </TableCell>
                <TableCell className="text-muted-foreground">
                  {formatDate(version.createdAt)}
                </TableCell>
                <TableCell>
                  <div className="flex justify-end gap-2">
                    <Button asChild size="sm" variant="outline">
                      <Link
                        to={`/app/contracts/${contractId}/versions/${version.id}`}
                      >
                        Chi tiết
                      </Link>
                    </Button>
                    <Button asChild size="sm" variant="outline">
                      <a
                        href={version.fileUrl}
                        rel="noreferrer"
                        target="_blank"
                      >
                        Mở file
                        <ExternalLink aria-hidden="true" />
                      </a>
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </DataTableSurface>

      <div className="grid gap-4 md:hidden">
        {versions.map((version) => (
          <Card
            className="hover:border-primary/20 overflow-hidden transition-[border-color,box-shadow] hover:shadow-[0_8px_30px_rgba(15,23,42,0.06)]"
            key={version.id}
          >
            <CardHeader>
              <div className="flex items-start gap-3">
                <div className="bg-primary/10 text-primary ring-primary/10 flex size-11 shrink-0 items-center justify-center rounded-xl ring-1">
                  <FileClock aria-hidden="true" className="size-5" />
                </div>
                <div className="min-w-0">
                  <CardTitle className="text-base">
                    <span className="flex flex-wrap items-center gap-2">
                      Phiên bản {version.versionNumber}
                      {version.id === signingVersionId ? (
                        <Badge variant="info">
                          <LockKeyhole aria-hidden="true" className="size-3" />
                          Phiên bản ký
                        </Badge>
                      ) : null}
                    </span>
                  </CardTitle>
                  <CardDescription>
                    Tạo {formatDate(version.createdAt)}
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="bg-surface-subtle/70 space-y-3 rounded-xl p-3.5">
                <p className="text-muted-foreground text-sm">
                  {version.changeNote ?? 'Không có ghi chú thay đổi.'}
                </p>
                <code className="bg-muted block truncate rounded-lg p-2 text-xs">
                  {version.fileHash}
                </code>
              </div>
              <div className="border-border/70 flex flex-wrap justify-end gap-2 border-t pt-4">
                <Button asChild className="mr-auto" size="sm">
                  <Link
                    to={`/app/contracts/${contractId}/versions/${version.id}`}
                  >
                    Chi tiết
                  </Link>
                </Button>
                <Button asChild size="sm" variant="outline">
                  <a href={version.fileUrl} rel="noreferrer" target="_blank">
                    Mở file
                    <ExternalLink aria-hidden="true" />
                  </a>
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </>
  );
}
