'use client';

import { useState } from 'react';
import { useRouter, useSearchParams, usePathname } from 'next/navigation';
import { format } from 'date-fns';
import { CalendarIcon, ChevronLeft, ChevronRight } from 'lucide-react';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Button, buttonVariants } from '@/components/ui/button';
import { cn } from '@/lib/utils';

function formatDate(date: Date): string {
  const day = date.getDate();
  const suffix =
    day % 100 >= 11 && day % 100 <= 13 ? 'th'
    : day % 10 === 1 ? 'st'
    : day % 10 === 2 ? 'nd'
    : day % 10 === 3 ? 'rd'
    : 'th';
  return `${day}${suffix} ${format(date, 'MMM yyyy')}`;
}

type Props = { value: string; onDateChange?: (date: string) => void };

export function DatePicker({ value, onDateChange }: Props) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [open, setOpen] = useState(false);

  const selected = new Date(`${value}T00:00:00`);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const isToday = selected.getTime() === today.getTime();

  function navigate(date: Date) {
    const dateStr = format(date, 'yyyy-MM-dd');
    if (onDateChange) {
      onDateChange(dateStr);
    } else {
      const params = new URLSearchParams(searchParams.toString());
      params.set('date', dateStr);
      router.replace(`${pathname}?${params.toString()}`);
    }
  }

  function shift(days: number) {
    const d = new Date(selected);
    d.setDate(d.getDate() + days);
    navigate(d);
  }

  return (
    <div className="flex items-center gap-2">
      <Button variant="ghost" size="icon" onClick={() => shift(-1)} aria-label="Previous day">
        <ChevronLeft className="size-4" />
      </Button>

      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger className={cn(buttonVariants({ variant: 'outline' }), 'min-w-52 justify-center gap-2')}>
          <CalendarIcon className="size-4 text-muted-foreground" />
          <span className="font-medium">
            {isToday ? 'Today' : formatDate(selected)}
          </span>
          {!isToday && (
            <span className="text-xs text-muted-foreground">
              {format(selected, 'EEEE')}
            </span>
          )}
        </PopoverTrigger>
        <PopoverContent className="w-auto p-0" align="center">
          <Calendar
            mode="single"
            selected={selected}
            onSelect={(date) => {
              if (date) {
                navigate(date);
                setOpen(false);
              }
            }}
            initialFocus
          />
        </PopoverContent>
      </Popover>

      <Button variant="ghost" size="icon" onClick={() => shift(1)} aria-label="Next day">
        <ChevronRight className="size-4" />
      </Button>
    </div>
  );
}
