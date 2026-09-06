import { ChevronLeft, ChevronRight } from 'lucide-react';

import { Button } from '@/components/ui/button';

interface PaginationProps {
  page: number;
  totalPages: number;
  total: number;
  itemLabel?: string;
  onPageChange: (page: number) => void;
}

export function Pagination({
  page,
  totalPages,
  total,
  itemLabel = 'mục',
  onPageChange,
}: PaginationProps) {
  if (totalPages <= 1) {
    return total > 0 ? (
      <p aria-live="polite" className="text-muted-foreground text-sm">
        Tổng cộng {total} {itemLabel}
      </p>
    ) : null;
  }

  return (
    <nav
      aria-label={`Phân trang ${itemLabel}`}
      className="border-border/70 flex flex-col gap-3 border-t pt-4 sm:flex-row sm:items-center sm:justify-between"
    >
      <p aria-live="polite" className="text-muted-foreground text-sm">
        Trang {page} / {totalPages} · {total} {itemLabel}
      </p>
      <div className="grid w-full grid-cols-2 items-center gap-2 sm:flex sm:w-auto sm:self-auto">
        <Button
          aria-label={`Trang trước của danh sách ${itemLabel}`}
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
          size="sm"
          type="button"
          variant="outline"
          className="w-full sm:w-auto"
        >
          <ChevronLeft aria-hidden="true" />
          Trước
        </Button>
        <Button
          aria-label={`Trang sau của danh sách ${itemLabel}`}
          disabled={page >= totalPages}
          onClick={() => onPageChange(page + 1)}
          size="sm"
          type="button"
          variant="outline"
          className="w-full sm:w-auto"
        >
          Sau
          <ChevronRight aria-hidden="true" />
        </Button>
      </div>
    </nav>
  );
}
