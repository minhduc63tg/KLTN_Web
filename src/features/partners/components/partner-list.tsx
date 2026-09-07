import { Building2, Eye, Mail, MapPin, Pencil, Phone } from 'lucide-react';
import { Link } from 'react-router-dom';

import { DataTableSurface } from '@/components/common/data-table-surface';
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

import type { Partner } from '../types/partner';
import { DeletePartnerDialog } from './delete-partner-dialog';

interface PartnerListProps {
  partners: Partner[];
}

export function PartnerList({ partners }: PartnerListProps) {
  return (
    <>
      <DataTableSurface className="hidden md:block">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Đối tác</TableHead>
              <TableHead>Liên hệ</TableHead>
              <TableHead>Địa chỉ</TableHead>
              <TableHead>Cập nhật</TableHead>
              <TableHead className="text-right">Thao tác</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {partners.map((partner) => (
              <TableRow key={partner.id}>
                <TableCell>
                  <Link
                    className="text-foreground hover:text-primary font-medium hover:underline"
                    to={`/app/partners/${partner.id}`}
                  >
                    {partner.name}
                  </Link>
                </TableCell>
                <TableCell>
                  <div className="text-muted-foreground space-y-1">
                    <p>{partner.email ?? 'Chưa có email'}</p>
                    <p>{partner.phone ?? 'Chưa có số điện thoại'}</p>
                  </div>
                </TableCell>
                <TableCell className="text-muted-foreground max-w-64 truncate">
                  {partner.address ?? 'Chưa có địa chỉ'}
                </TableCell>
                <TableCell className="text-muted-foreground">
                  {formatDate(partner.updatedAt)}
                </TableCell>
                <TableCell>
                  <div className="flex justify-end gap-1">
                    <Button asChild size="sm" variant="outline">
                      <Link to={`/app/partners/${partner.id}`}>
                        <Eye aria-hidden="true" />
                        Xem
                      </Link>
                    </Button>
                    <Button
                      asChild
                      aria-label={`Sửa ${partner.name}`}
                      size="icon"
                      variant="ghost"
                    >
                      <Link to={`/app/partners/${partner.id}/edit`}>
                        <Pencil aria-hidden="true" />
                      </Link>
                    </Button>
                    <DeletePartnerDialog compact partner={partner} />
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </DataTableSurface>

      <div className="grid gap-4 md:hidden">
        {partners.map((partner) => (
          <Card
            className="hover:border-primary/20 overflow-hidden transition-[border-color,box-shadow] hover:shadow-[0_8px_30px_rgba(15,23,42,0.06)]"
            key={partner.id}
          >
            <CardHeader>
              <div className="flex items-start gap-3">
                <div className="bg-primary/10 text-primary ring-primary/10 flex size-11 shrink-0 items-center justify-center rounded-xl ring-1">
                  <Building2 aria-hidden="true" className="size-5" />
                </div>
                <div className="min-w-0">
                  <CardTitle className="truncate text-base">
                    {partner.name}
                  </CardTitle>
                  <CardDescription>
                    Cập nhật {formatDate(partner.updatedAt)}
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="bg-surface-subtle/70 text-muted-foreground space-y-2 rounded-xl p-3.5 text-sm">
                <p className="flex items-start gap-2">
                  <Mail aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
                  <span className="break-all">
                    {partner.email ?? 'Chưa có email'}
                  </span>
                </p>
                <p className="flex items-start gap-2">
                  <Phone
                    aria-hidden="true"
                    className="mt-0.5 size-4 shrink-0"
                  />
                  <span>{partner.phone ?? 'Chưa có số điện thoại'}</span>
                </p>
                <p className="flex items-start gap-2">
                  <MapPin
                    aria-hidden="true"
                    className="mt-0.5 size-4 shrink-0"
                  />
                  <span>{partner.address ?? 'Chưa có địa chỉ'}</span>
                </p>
              </div>
              <div className="border-border/70 flex items-center justify-end gap-2 border-t pt-4">
                <Button asChild className="mr-auto" size="sm">
                  <Link to={`/app/partners/${partner.id}`}>Mở đối tác</Link>
                </Button>
                <Button asChild size="sm" variant="outline">
                  <Link to={`/app/partners/${partner.id}/edit`}>Sửa</Link>
                </Button>
                <DeletePartnerDialog compact partner={partner} />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </>
  );
}
