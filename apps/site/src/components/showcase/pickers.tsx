import {
  CalendarBlankIcon,
  CaretDownIcon,
  CaretLeftIcon,
  CaretRightIcon,
} from "@phosphor-icons/react";
import { Demo } from "@/components/showcase/demo";
import {
  Autocomplete,
  AutocompleteContent,
  AutocompleteEmpty,
  AutocompleteInput,
  AutocompleteItem,
  AutocompleteLabel,
  AutocompleteList,
} from "@/components/ui/autocomplete";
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
import {
  ColorPicker,
  ColorPickerArea,
  ColorPickerAreaThumb,
  ColorPickerInput,
  ColorPickerSlider,
  ColorPickerSliderThumb,
  ColorPickerSwatches,
  ColorPickerSwatchItem,
} from "@/components/ui/color-picker";
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxItemIndicator,
  ComboboxLabel,
  ComboboxList,
  ComboboxTrigger,
} from "@/components/ui/combobox";
import { DateInput } from "@/components/ui/date-input";
import {
  DatePicker,
  DatePickerContent,
  DatePickerInput,
  DatePickerTrigger,
} from "@/components/ui/date-picker";
import { Field, FieldLabel } from "@/components/ui/field";
import { Listbox, ListboxItem, ListboxItemIndicator } from "@/components/ui/listbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectItemIndicator,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { TimeInput } from "@/components/ui/time-input";

const frameworks = ["Astro", "Next.js", "Nuxt", "Remix", "SvelteKit"];

function MonthView() {
  return (
    <>
      <CalendarPrevious aria-label="Previous month">
        <CaretLeftIcon aria-hidden />
      </CalendarPrevious>
      <CalendarHeading />
      <CalendarNext aria-label="Next month">
        <CaretRightIcon aria-hidden />
      </CalendarNext>
      <CalendarGrid>
        <CalendarWeekdays>{(index) => <CalendarWeekday index={index} />}</CalendarWeekdays>
        <CalendarWeeks>{(cell) => <CalendarDay value={cell.date} />}</CalendarWeeks>
      </CalendarGrid>
    </>
  );
}

function PickerDemos() {
  return (
    <>
      <Demo name="Select">
        <Field className="items-center">
          <Select placeholder="Select a role">
            <SelectLabel>Role</SelectLabel>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {["Viewer", "Editor", "Admin"].map((role) => (
                <SelectItem key={role} value={role}>
                  {role}
                  <SelectItemIndicator />
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Field>
      </Demo>
      <Demo name="Combobox">
        <Combobox>
          <div className="flex w-full max-w-xs flex-col gap-2">
            <ComboboxLabel>Framework</ComboboxLabel>
            <div className="flex gap-1">
              <ComboboxInput placeholder="Select a framework" />
              <ComboboxTrigger aria-label="Show frameworks">
                <CaretDownIcon aria-hidden />
              </ComboboxTrigger>
            </div>
          </div>
          <ComboboxContent>
            <ComboboxEmpty>No frameworks found.</ComboboxEmpty>
            <ComboboxList>
              {frameworks.map((name) => (
                <ComboboxItem key={name} value={name}>
                  {name}
                  <ComboboxItemIndicator />
                </ComboboxItem>
              ))}
            </ComboboxList>
          </ComboboxContent>
        </Combobox>
      </Demo>
      <Demo name="Autocomplete">
        <Autocomplete>
          <div className="flex w-full max-w-xs flex-col gap-2">
            <AutocompleteLabel>Favorite framework</AutocompleteLabel>
            <AutocompleteInput placeholder="e.g. Astro" />
          </div>
          <AutocompleteContent>
            <AutocompleteEmpty>No matches.</AutocompleteEmpty>
            <AutocompleteList>
              {frameworks.map((name) => (
                <AutocompleteItem key={name} value={name}>
                  {name}
                </AutocompleteItem>
              ))}
            </AutocompleteList>
          </AutocompleteContent>
        </Autocomplete>
      </Demo>
      <Demo name="Listbox">
        <Listbox
          aria-label="Email me about"
          multiple
          defaultValue={["Mentions"]}
          className="max-w-xs"
        >
          {["Comments", "Mentions", "Reactions", "Billing"].map((topic) => (
            <ListboxItem key={topic} value={topic}>
              {topic}
              <ListboxItemIndicator />
            </ListboxItem>
          ))}
        </Listbox>
      </Demo>
      <Demo name="Calendar">
        <Calendar aria-label="Date" defaultValue="2026-11-18" className="max-w-fit">
          <MonthView />
        </Calendar>
      </Demo>
      <Demo name="Date Input">
        <Field className="max-w-xs">
          <FieldLabel>Start date</FieldLabel>
          <DateInput defaultValue="2026-11-18" />
        </Field>
      </Demo>
      <Demo name="Time Input">
        <Field className="max-w-xs">
          <FieldLabel>Meeting time</FieldLabel>
          <TimeInput defaultValue="09:30" />
        </Field>
      </Demo>
      <Demo name="Date Picker">
        <DatePicker defaultValue="2026-11-18">
          <div className="flex gap-1">
            <DatePickerInput aria-label="Due date" />
            <DatePickerTrigger aria-label="Open calendar">
              <CalendarBlankIcon aria-hidden />
            </DatePickerTrigger>
          </div>
          <DatePickerContent>
            <div className="flex w-56 flex-wrap items-center justify-between gap-2">
              <MonthView />
            </div>
          </DatePickerContent>
        </DatePicker>
      </Demo>
      <Demo name="Color Picker">
        <ColorPicker aria-label="Brand color" defaultValue="#0ea5e9">
          <ColorPickerArea>
            <ColorPickerAreaThumb />
          </ColorPickerArea>
          <ColorPickerSlider channel="hue">
            <ColorPickerSliderThumb />
          </ColorPickerSlider>
          <ColorPickerInput aria-label="Hex" />
          <ColorPickerSwatches aria-label="Presets">
            {["#ef4444", "#22c55e", "#8b5cf6"].map((color) => (
              <ColorPickerSwatchItem key={color} value={color} />
            ))}
          </ColorPickerSwatches>
        </ColorPicker>
      </Demo>
    </>
  );
}

export { PickerDemos };
