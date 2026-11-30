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
import type { BenchProps, Settings } from "@/lab/types";

const today = "2026-10-16";
const weekends = { weekday: [0, 6] };

const shown = (value: string | readonly string[] | null) => {
  if (typeof value === "string") {
    return value;
  }
  return value === null || value.length === 0 ? "None" : value.join(", ");
};

const modeOf = (settings: Settings) => {
  if (settings.range) {
    return "range" as const;
  }
  return settings.multiple ? ("multiple" as const) : ("single" as const);
};

const Booking = ({ settings, confirm, onChange }: BenchProps) => {
  const [picked, setPicked] = useState("None");
  return (
    <div className="flex w-60 flex-col gap-4">
      <Calendar
        aria-label="Booking date"
        mode={modeOf(settings)}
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

const CalendarBench = (props: BenchProps) => <Booking key={modeOf(props.settings)} {...props} />;

export { CalendarBench, today };
