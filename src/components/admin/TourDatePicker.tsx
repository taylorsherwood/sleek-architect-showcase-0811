import { useState } from "react";
import { format } from "date-fns";
import { CalendarIcon } from "lucide-react";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";

export default function TourDatePicker({ value, onChange, label }: { value: string | null; onChange: (value: string | null) => void; label: string }) {
  const [open, setOpen] = useState(false);
  const date = value ? new Date(`${value}T00:00:00`) : undefined;
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button type="button" aria-label={label} className="w-full flex items-center justify-between gap-3 border border-border bg-white px-3 py-2 text-sm text-foreground text-left">
          {date ? format(date, "MMM d, yyyy") : "Select date"}<CalendarIcon size={16} className="text-muted-foreground" />
        </button>
      </PopoverTrigger>
      <PopoverContent align="start" className="w-auto p-0 pointer-events-auto">
        <Calendar mode="single" selected={date} defaultMonth={date} onSelect={(selected) => { onChange(selected ? format(selected, "yyyy-MM-dd") : null); setOpen(false); }} initialFocus className="pointer-events-auto" />
      </PopoverContent>
    </Popover>
  );
}