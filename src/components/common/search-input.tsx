import { Search, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';

interface SearchInputProps {
  initialValue?: string;
  placeholder?: string;
  onSearch: (value: string) => void;
  delay?: number;
  maxLength?: number;
  /** Overrides the default `sm:max-w-sm` width cap of the wrapper. */
  className?: string;
}

export function SearchInput({
  initialValue = '',
  placeholder = 'Tìm kiếm…',
  onSearch,
  delay = 350,
  maxLength,
  className,
}: SearchInputProps) {
  const [value, setValue] = useState(initialValue);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(
    () => () => {
      if (timer.current) {
        clearTimeout(timer.current);
      }
    },
    [],
  );

  const queueSearch = (nextValue: string) => {
    setValue(nextValue);

    if (timer.current) {
      clearTimeout(timer.current);
    }

    timer.current = setTimeout(() => onSearch(nextValue.trim()), delay);
  };

  const clearSearch = () => {
    setValue('');
    if (timer.current) {
      clearTimeout(timer.current);
      timer.current = null;
    }
    onSearch('');
  };

  return (
    <div className={cn('group relative w-full sm:max-w-sm', className)}>
      <Search
        aria-hidden="true"
        className="text-muted-foreground group-focus-within:text-primary absolute top-1/2 left-3.5 size-4 -translate-y-1/2 transition-colors"
      />
      <Input
        aria-label="Tìm kiếm"
        className="pr-11 pl-10"
        maxLength={maxLength}
        onChange={(event) => queueSearch(event.target.value)}
        placeholder={placeholder}
        type="search"
        value={value}
      />
      {value ? (
        <Button
          aria-label="Xoá nội dung tìm kiếm"
          className="text-muted-foreground absolute top-1/2 right-1 size-8 -translate-y-1/2"
          onClick={clearSearch}
          size="icon"
          type="button"
          variant="ghost"
        >
          <X aria-hidden="true" />
        </Button>
      ) : null}
    </div>
  );
}
