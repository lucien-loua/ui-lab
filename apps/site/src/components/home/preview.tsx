import { CalendarBlankIcon, CaretLeftIcon, CaretRightIcon } from "@phosphor-icons/react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  CalendarDay,
  CalendarGrid,
  CalendarHeading,
  CalendarNext,
  CalendarPrevious,
  CalendarWeekday,
  CalendarWeekdays,
  CalendarWeeks,
  DatePicker,
  DatePickerContent,
  DatePickerInput,
  DatePickerTrigger,
} from "@/components/ui/date-picker";
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Menu, MenuContent, MenuItem, MenuSeparator, MenuTrigger } from "@/components/ui/menu";
import {
  Slider,
  SliderControl,
  SliderIndicator,
  SliderThumb,
  SliderTrack,
} from "@/components/ui/slider";
import { Switch, SwitchThumb } from "@/components/ui/switch";
import { Tabs, TabsIndicator, TabsList, TabsPanel, TabsTab } from "@/components/ui/tabs";

function Card({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="flex min-w-0 flex-col gap-4 rounded-xl border bg-card p-5 text-card-foreground">
      <h3 className="text-sm font-medium">{title}</h3>
      {children}
    </div>
  );
}

function ProjectForm() {
  const [saved, setSaved] = useState("");
  return (
    <form
      className="flex flex-col gap-4"
      onSubmit={(event) => {
        event.preventDefault();
        const name = new FormData(event.currentTarget).get("name");
        if (typeof name === "string") setSaved(`Saved “${name}”.`);
      }}
    >
      <Field name="name">
        <FieldLabel>Project name</FieldLabel>
        <Input defaultValue="Apollo" required />
      </Field>
      <label className="flex items-center justify-between gap-2 text-sm">
        Weekly digest
        <Switch name="digest" defaultChecked>
          <SwitchThumb />
        </Switch>
      </label>
      <Button type="submit">Save changes</Button>
      <p role="status" className="min-h-5 text-sm text-muted-foreground">
        {saved}
      </p>
    </form>
  );
}

function Schedule() {
  return (
    <>
      <Field>
        <FieldLabel>Launch date</FieldLabel>
        <DatePicker defaultValue="2026-12-01">
          <div className="flex gap-1">
            <DatePickerInput />
            <DatePickerTrigger aria-label="Open calendar">
              <CalendarBlankIcon aria-hidden />
            </DatePickerTrigger>
          </div>
          <DatePickerContent>
            <div className="flex w-56 flex-wrap items-center justify-between gap-2">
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
            </div>
          </DatePickerContent>
        </DatePicker>
      </Field>
      <Field>
        <FieldLabel>Team size</FieldLabel>
        <Slider defaultValue={4} min={1} max={20}>
          <SliderControl>
            <SliderTrack>
              <SliderIndicator />
              <SliderThumb />
            </SliderTrack>
          </SliderControl>
        </Slider>
        <FieldDescription>Between 1 and 20 people.</FieldDescription>
      </Field>
    </>
  );
}

function Workspace() {
  const [action, setAction] = useState("");
  return (
    <>
      <Tabs defaultValue="overview">
        <TabsList aria-label="Workspace">
          <TabsIndicator />
          <TabsTab value="overview">Overview</TabsTab>
          <TabsTab value="activity">Activity</TabsTab>
        </TabsList>
        <TabsPanel value="overview">Three projects are on track.</TabsPanel>
        <TabsPanel value="activity">Version 2.4.1 shipped today.</TabsPanel>
      </Tabs>
      <Menu onAction={(value) => setAction(`Chose ${value}.`)}>
        <MenuTrigger>Project actions</MenuTrigger>
        <MenuContent>
          <MenuItem value="Rename">Rename</MenuItem>
          <MenuItem value="Duplicate">Duplicate</MenuItem>
          <MenuSeparator />
          <MenuItem value="Archive">Archive</MenuItem>
        </MenuContent>
      </Menu>
      <p role="status" className="min-h-5 text-sm text-muted-foreground">
        {action}
      </p>
    </>
  );
}

function Preview() {
  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
      <Card title="Form">
        <ProjectForm />
      </Card>
      <Card title="Date and range">
        <Schedule />
      </Card>
      <Card title="Tabs and menu">
        <Workspace />
      </Card>
    </div>
  );
}

export { Preview };
