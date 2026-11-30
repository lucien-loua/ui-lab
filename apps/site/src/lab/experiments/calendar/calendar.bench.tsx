import { useState } from "react";
import {
  Calendar,
  CalendarDay,
  CalendarGrid,
  CalendarHeading,
  CalendarNext,
  CalendarPrevious,
  CalendarWeekday,
  CalendarWeekdays,
  CalendarWeeks,
} from "@/components/ui/calendar";
import { Result } from "@/lab/experiments/result";
import type { BenchProps } from "@/lab/types";

const today = "2026-10-16";
const weekends = { weekday: [0, 6] };

const shown = (value: string | readonly string[] | null) => {
  if (typeof value === "string") {
    return value;
  }
  return value === null || value.length === 0 ? "None" : value.join(", ");
};

const CalendarBench = ({ settings, confirm, onChange }: BenchProps) => {
  const [picked, setPicked] = useState("None");
  const mode = () => {
    if (settings.range) {
      return "range" as const;
    }
    return settings.multiple ? ("multiple" as const) : ("single" as const);
  };
  return (
    <div className="flex w-60 flex-col gap-4">
      <Calendar
        key={mode()}
        aria-label="Booking date"
        mode={mode()}
        today={today}
        locale="en-US"
        min={settings.limits ? "2026-10-05" : undefined}
        max={settings.limits ? "2026-11-20" : undefined}
        unavailable={settings.weekends ? weekends : undefined}
        disabled={settings.disabled}
        readOnly={settings.readOnly}
        deselectable={settings.deselectable}
        data-agent-confirm={confirm}
        onValueChange={(value, details) => {
          if (onChange(details)) {
            setPicked(shown(value));
          }
        }}
      >
        <CalendarPrevious />
        <CalendarHeading />
        <CalendarNext />
        <CalendarGrid>
          <CalendarWeekdays>{(index) => <CalendarWeekday index={index} />}</CalendarWeekdays>
          <CalendarWeeks>{(cell) => <CalendarDay value={cell.date} />}</CalendarWeeks>
        </CalendarGrid>
      </Calendar>
      <Result label="Booked" value={picked} />
    </div>
  );
};

export { CalendarBench, today };
