import type { Settings } from "@/lab/types";

const indent = (text: string, spaces: number) => text.replaceAll(/^(?=.)/gmu, " ".repeat(spaces));

const datePickerCode = (settings: Settings) => {
  const root = [
    settings.range ? 'mode="range"' : undefined,
    'today="2026-10-16"',
    'locale="en-US"',
    settings.limits && 'min="2026-10-05"',
    settings.limits && 'max="2026-11-20"',
    settings.weekends && "unavailable={{ weekday: [0, 6] }}",
    settings.disabled && "disabled",
    settings.readOnly && "readOnly",
    settings.required && "required",
    'name="due"',
    settings.cancel &&
      'onValueChange={(value, details) => {\n  if (details.source === "agent") details.cancel();\n}}',
  ].filter(Boolean);
  const inputs = settings.range
    ? '<DatePickerInput aria-label="Start date" />\n<span aria-hidden>–</span>\n<DatePickerInput end aria-label="End date" />'
    : '<DatePickerInput aria-label="Due date" />';
  const clear = settings.clear
    ? '\n<DatePickerClear aria-label="Clear dates">\n  <XIcon aria-hidden />\n</DatePickerClear>'
    : "";
  const field = `<InputGroup ref={setField}${settings.confirm ? '\n  data-agent-confirm="Changes the due date"' : ""}>
${indent(inputs + clear, 2)}
  <DatePickerTrigger>
    <CalendarBlankIcon aria-hidden />
  </DatePickerTrigger>
</InputGroup>`;
  const wrapper = [
    'className="flex w-fit min-w-60 flex-col items-stretch gap-2"',
    settings.rtl && 'dir="rtl"',
  ]
    .filter(Boolean)
    .join(" ");

  return `import { CalendarBlankIcon, XIcon } from "@phosphor-icons/react";
import { useState } from "react";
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
import { InputGroup } from "@/components/ui/input";

function DueDate() {
  const [field, setField] = useState<HTMLDivElement | null>(null);
  return (
    <div ${wrapper}>
      <DatePicker
${indent(root.join("\n"), 8)}
      >
${indent(field, 8)}
        <DatePickerHint>{(state) => \`Like \${state.example}\`}</DatePickerHint>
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
}

export { DueDate };
`;
};

export { datePickerCode };
