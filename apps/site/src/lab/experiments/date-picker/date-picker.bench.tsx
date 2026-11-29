import { CalendarBlankIcon, XIcon } from "@phosphor-icons/react";
import {
  CalendarDay,
  CalendarGrid,
  CalendarHeading,
  CalendarNext,
  CalendarPrevious,
  CalendarWeekday,
  CalendarWeekdays,
  CalendarWeeks,
} from "@/components/ui/calendar";
import {
  DatePicker,
  DatePickerClear,
  DatePickerContent,
  DatePickerHint,
  DatePickerInput,
  DatePickerTrigger,
} from "@/components/ui/date-picker";
import { useState } from "react";
import { InputGroup } from "@/components/ui/input";
import type { BenchProps } from "@/lab/types";

const today = "2026-10-16";
const weekends = { weekday: [0, 6] };

const DatePickerBench = ({ settings, confirm, onChange }: BenchProps) => {
  const [field, setField] = useState<HTMLDivElement | null>(null);
  return (
    <div className="flex w-fit min-w-60 flex-col items-stretch gap-2 in-data-sized:w-full in-data-sized:min-w-0">
      <DatePicker
        key={settings.range ? "range" : "single"}
        mode={settings.range ? "range" : "single"}
        today={today}
        locale="en-US"
        min={settings.limits ? "2026-10-05" : undefined}
        max={settings.limits ? "2026-11-20" : undefined}
        unavailable={settings.weekends ? weekends : undefined}
        disabled={settings.disabled}
        readOnly={settings.readOnly}
        required={settings.required}
        name="due"
        onValueChange={(_, details) => {
          onChange(details);
        }}
      >
        <InputGroup ref={setField} data-agent-confirm={confirm}>
          <DatePickerInput aria-label={settings.range ? "Start date" : "Due date"} />
          {settings.range && (
            <>
              <span aria-hidden>–</span>
              <DatePickerInput end aria-label="End date" />
            </>
          )}
          {settings.clear && (
            <DatePickerClear aria-label="Clear dates">
              <XIcon aria-hidden />
            </DatePickerClear>
          )}
          <DatePickerTrigger>
            <CalendarBlankIcon aria-hidden />
          </DatePickerTrigger>
        </InputGroup>
        <DatePickerHint>{(state) => `Like ${state.example}`}</DatePickerHint>
        <DatePickerContent anchor={field}>
          <div className="flex items-center justify-between gap-1">
            <CalendarPrevious />
            <CalendarHeading />
            <CalendarNext />
          </div>
          <CalendarGrid>
            <CalendarWeekdays>{(index) => <CalendarWeekday index={index} />}</CalendarWeekdays>
            <CalendarWeeks>{(cell) => <CalendarDay value={cell.date} />}</CalendarWeeks>
          </CalendarGrid>
        </DatePickerContent>
      </DatePicker>
    </div>
  );
};

export { DatePickerBench, today };
