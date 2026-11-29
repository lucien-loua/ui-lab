import type { Settings } from "@/lab/types";

const calendarCode = (settings: Settings) => {
  const mode = () => {
    if (settings.range) {
      return "range";
    }
    return settings.multiple ? "multiple" : "single";
  };
  const root = [
    'aria-label="Booking date"',
    `mode="${mode()}"`,
    'today="2026-10-16"',
    'locale="en-US"',
    settings.limits && 'min="2026-10-05"',
    settings.limits && 'max="2026-11-20"',
    settings.weekends && "unavailable={{ weekday: [0, 6] }}",
    settings.disabled && "disabled",
    settings.readOnly && "readOnly",
    settings.deselectable && "deselectable",
    settings.confirm && 'data-agent-confirm="Books the date"',
    "onValueChange={(value) => setBooked(value)}",
  ].filter(Boolean);
  const wrapper = ['className="flex w-60 flex-col gap-4"', settings.rtl && 'dir="rtl"']
    .filter(Boolean)
    .join(" ");

  return `import { useState } from "react";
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
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";

function Booking() {
  const [booked, setBooked] = useState<string | string[] | null>(null);
  return (
    <div ${wrapper}>
      <Calendar
${root.map((line) => `        ${line}`).join("\n")}
      >
        <CalendarPrevious />
        <CalendarHeading />
        <CalendarNext />
        <CalendarGrid>
          <CalendarWeekdays>{(index) => <CalendarWeekday index={index} />}</CalendarWeekdays>
          <CalendarWeeks>{(cell) => <CalendarDay value={cell.date} />}</CalendarWeeks>
        </CalendarGrid>
      </Calendar>
      <Field>
        <FieldLabel>Booked</FieldLabel>
        <Input readOnly value={[booked ?? []].flat().join(", ") || "None"} />
      </Field>
    </div>
  );
}

export { Booking };
`;
};

export { calendarCode };
