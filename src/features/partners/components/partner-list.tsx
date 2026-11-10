import {
  Eye,
  Mail,
  MapPin,
  Pencil,
  Phone,
  type LucideIcon,
} from 'lucide-react';
import { Link } from 'react-router-dom';

import { DataTableSurface } from '@/components/common/data-table-surface';
import { EntityAvatar } from '@/components/common/entity-avatar';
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
import { cn } from '@/lib/utils';

import type { Partner } from '../types/partner';
import { DeletePartnerDialog } from './delete-partner-dialog';

interface PartnerListProps {
  partners: Partner[];
}

/** A contact line with its icon; missing values are visibly de-emphasised. */
function ContactLine({
  icon: Icon,
  value,
  missingLabel,
  breakAll = false,
  truncate = false,
}: {
  icon: LucideIcon;
  value: string | null;
  missingLabel: string;
  breakAll?: boolean;
  truncate?: boolean;
}) {
  return (
    <p
      className={cn(
        'flex min-w-0 items-start gap-2',
        value ? 'text-muted-foreground' : 'text-muted-foreground/70 italic',
      )}
    >
      <Icon
        aria-hidden="true"
        className={cn('mt-0.5 size-4 shrink-0', !value && 'opacity-50')}
      />
      <span className={cn(breakAll && 'break-all', truncate && 'truncate')}>
        {value ?? missingLabel}
      </span>
    </p>
  );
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
                    className="text-foreground hover:text-primary flex items-center gap-3 font-medium"
                    to={`/app/partners/${partner.id}`}
                  >
                    <EntityAvatar
                      className="size-9 text-xs"
                      name={partner.name}
                    />
                    <span className="hover:underline">{partner.name}</span>
                  </Link>
                </TableCell>
                <TableCell>
                  <div className="space-y-1">
                    <ContactLine
                      icon={Mail}
                      missingLabel="Chưa có email"
                      value={partner.email}
                    />
                    <ContactLine
                      icon={Phone}
                      missingLabel="Chưa có số điện thoại"
                      value={partner.phone}
                    />
                  </div>
                </TableCell>
                <TableCell className="max-w-64">
                  <ContactLine
                    icon={MapPin}
                    missingLabel="Chưa có địa chỉ"
                    truncate
                    value={partner.address}
                  />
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
                <EntityAvatar
                  className="size-11 rounded-xl text-sm"
                  name={partner.name}
                />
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
              <div className="bg-surface-subtle/70 space-y-2 rounded-xl p-3.5 text-sm">
                <ContactLine
                  breakAll
                  icon={Mail}
                  missingLabel="Chưa có email"
                  value={partner.email}
                />
                <ContactLine
                  icon={Phone}
                  missingLabel="Chưa có số điện thoại"
                  value={partner.phone}
                />
                <ContactLine
                  icon={MapPin}
                  missingLabel="Chưa có địa chỉ"
                  value={partner.address}
                />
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
