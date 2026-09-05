import { ExternalLink, FileClock } from 'lucide-react';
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
import { formatDate } from '@/lib/formatters/date';

import type { ContractVersion } from '../types/contract-version';

interface ContractVersionListProps {
  contractId: string;
  versions: ContractVersion[];
}

export function ContractVersionList({
  contractId,
  versions,
}: ContractVersionListProps) {
  return (
    <>
      <div className="bg-card hidden overflow-hidden rounded-xl border md:block">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Phiên bản</TableHead>
              <TableHead>Ghi chú</TableHead>
              <TableHead>SHA-256</TableHead>
              <TableHead>Ngày tạo</TableHead>
              <TableHead className="text-right">Tài liệu</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {versions.map((version) => (
              <TableRow key={version.id}>
                <TableCell>
                  <Link
                    className="hover:text-primary font-semibold hover:underline"
                    to={`/app/contracts/${contractId}/versions/${version.id}`}
                  >
                    Phiên bản {version.versionNumber}
                  </Link>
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
                  <div className="flex justify-end">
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
      </div>

      <div className="grid gap-4 md:hidden">
        {versions.map((version) => (
          <Card key={version.id}>
            <CardHeader>
              <div className="flex items-start gap-3">
                <div className="bg-primary/10 text-primary flex size-10 shrink-0 items-center justify-center rounded-lg">
                  <FileClock aria-hidden="true" className="size-5" />
                </div>
                <div className="min-w-0">
                  <CardTitle className="text-base">
                    Phiên bản {version.versionNumber}
                  </CardTitle>
                  <CardDescription>
                    Tạo {formatDate(version.createdAt)}
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-muted-foreground text-sm">
                {version.changeNote ?? 'Không có ghi chú thay đổi.'}
              </p>
              <code className="bg-muted block truncate rounded p-2 text-xs">
                {version.fileHash}
              </code>
              <div className="flex flex-wrap justify-end gap-2 border-t pt-4">
                <Button asChild size="sm" variant="outline">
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
