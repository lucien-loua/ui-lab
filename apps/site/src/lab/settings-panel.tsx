import { useEffect, useId, useState } from "react";
import { Hint } from "@/components/hint";
import { PaneToolbar } from "@/components/pane-toolbar";
import {
  Accordion,
  AccordionHeader,
  AccordionItem,
  AccordionPanel,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import {
  SegmentedControl,
  SegmentedControlIndicator,
  SegmentedControlItem,
} from "@/components/ui/segmented-control";
import {
  NumberInput,
  NumberInputControl,
  NumberInputDecrement,
  NumberInputGroup,
  NumberInputIncrement,
} from "@/components/ui/number-input";
import { Switch, SwitchThumb } from "@/components/ui/switch";
import type { Control, Settings } from "@/lab/types";
import type { Policy } from "@/lab/use-bridge";
import { widthLimits } from "@/lab/width";

const guards: Control[] = [
  {
    key: "confirm",
    label: "data-agent-confirm",
    description: "A person has to approve each agent step.",
  },
  {
    key: "secret",
    label: "data-agent-secret",
    description: "The agent reads the value as redacted.",
  },
  {
    key: "cancel",
    label: "app cancels changes",
    description: "onValueChange refuses what the agent sets.",
  },
];

const policies: { value: Policy; label: string }[] = [
  { value: "allow", label: "Allow" },
  { value: "ask", label: "Ask me" },
  { value: "refuse", label: "Refuse" },
];

const sectionsKey = "lab-settings-sections";

function SwitchRow({
  control,
  checked,
  onCheckedChange,
}: {
  control: Control;
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
}) {
  const id = useId();
  return (
    <label className="flex cursor-pointer items-center justify-between gap-3 px-3 py-1.5 hover:bg-muted/60">
      <span className="flex min-w-0 flex-col gap-0.5">
        <span id={`${id}-name`} className="font-mono text-xs">
          {control.label}
        </span>
        <span id={`${id}-description`} className="text-xs text-muted-foreground">
          {control.description}
        </span>
      </span>
      <Switch
        aria-labelledby={`${id}-name`}
        aria-describedby={`${id}-description`}
        checked={checked}
        onCheckedChange={onCheckedChange}
      >
        <SwitchThumb />
      </Switch>
    </label>
  );
}

// One choice among a few, named on the start side.
function ChoiceRow({
  label,
  value,
  options,
  onValueChange,
}: {
  label: string;
  value: string;
  options: { value: string; label: string }[];
  onValueChange: (value: string) => void;
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-1.5">
      <span className="text-xs">{label}</span>
      <SegmentedControl
        aria-label={label}
        value={value}
        onValueChange={(next) => next && onValueChange(next)}
      >
        <SegmentedControlIndicator />
        {options.map((option) => (
          <SegmentedControlItem key={option.value} value={option.value}>
            {option.label}
          </SegmentedControlItem>
        ))}
      </SegmentedControl>
    </div>
  );
}

function WidthRow({
  width,
  onWidthChange,
}: {
  width: number | null;
  onWidthChange: (width: number | null) => void;
}) {
  // What is being typed, applied once committed.
  const [draft, setDraft] = useState(width);
  const [revision, setRevision] = useState(0);
  useEffect(() => setDraft(width), [width]);

  return (
    <>
      <ChoiceRow
        label="Width"
        value={width === null ? "auto" : "custom"}
        options={[
          { value: "auto", label: "Auto" },
          { value: "custom", label: "Custom" },
        ]}
        onValueChange={(value) => onWidthChange(value === "auto" ? null : widthLimits.initial)}
      />
      {width !== null && (
        <NumberInput
          key={revision}
          className="px-3 py-1.5"
          min={widthLimits.min}
          max={widthLimits.max}
          largeStep={40}
          value={draft}
          onValueChange={setDraft}
          onValueCommit={(value) => value !== null && onWidthChange(value)}
        >
          <div className="flex items-center justify-end gap-2">
            <NumberInputGroup className="w-32">
              <NumberInputDecrement aria-label="Narrower" />
              <NumberInputControl
                aria-label="Width in pixels"
                // An emptied field shows the applied width again: Auto is the choice above.
                onBlur={(event) => {
                  if (event.currentTarget.value.trim()) return;
                  // The number input commits the empty text after this handler, so start over.
                  setTimeout(() => {
                    setDraft(width);
                    setRevision((count) => count + 1);
                  });
                }}
              />
              <NumberInputIncrement aria-label="Wider" />
            </NumberInputGroup>
            <span aria-hidden className="text-xs text-muted-foreground">
              px
            </span>
          </div>
        </NumberInput>
      )}
    </>
  );
}

function Section({
  value,
  title,
  active,
  children,
}: {
  value: string;
  title: string;
  active: number;
  children: React.ReactNode;
}) {
  return (
    <AccordionItem value={value} className="last:border-b">
      <AccordionHeader>
        <AccordionTrigger variant="section">
          <span className="flex-1">{title}</span>
          {active > 0 && (
            <span className="rounded-full bg-primary px-1 text-primary-foreground tabular-nums">
              {active}
              <span className="sr-only"> active</span>
            </span>
          )}
        </AccordionTrigger>
      </AccordionHeader>
      <AccordionPanel>{children}</AccordionPanel>
    </AccordionItem>
  );
}

function SettingsPanel({
  controls,
  settings,
  width,
  onSetupChange,
  policy,
  onPolicyChange,
}: {
  controls: Control[];
  settings: Settings;
  width: number | null;
  onSetupChange: (settings: Settings, width: number | null) => void;
  policy: Policy;
  onPolicyChange: (policy: Policy) => void;
}) {
  const [open, setOpen] = useState(["component", "environment", "agent"]);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(sectionsKey);
      if (saved) setOpen(JSON.parse(saved) as string[]);
    } catch {
      // Blocked storage or an unreadable entry: every section stays open.
    }
  }, []);

  const count = (items: { key: string }[]) => items.filter((item) => settings[item.key]).length;
  const environment = Number(settings.rtl ?? false) + Number(width !== null);
  const active = count([...controls, ...guards]) + environment;
  const set = (key: string, on: boolean) => onSetupChange({ ...settings, [key]: on }, width);
  const rows = (items: Control[]) =>
    items.map((control) => (
      <SwitchRow
        key={control.key}
        control={control}
        checked={settings[control.key] ?? false}
        onCheckedChange={(on) => set(control.key, on)}
      />
    ));

  return (
    <>
      <PaneToolbar title={`${active} active`}>
        <Hint label="Turn every setting off" shortcut="mod+alt+r">
          <Button
            variant="ghost"
            className="aria-disabled:opacity-50"
            aria-disabled={active === 0 || undefined}
            onClick={() => onSetupChange({}, null)}
          >
            Reset
          </Button>
        </Hint>
      </PaneToolbar>
      {/* relative: the switches' hidden inputs are absolute, and must scroll with this list. */}
      <div className="relative min-h-0 flex-1 overflow-y-auto">
        <Accordion
          multiple
          aria-label="Settings"
          value={open}
          onValueChange={(value) => {
            setOpen(value);
            try {
              localStorage.setItem(sectionsKey, JSON.stringify(value));
            } catch {
              // The sections then reopen on the next reload.
            }
          }}
        >
          <Section value="component" title="Component" active={count(controls)}>
            {rows(controls)}
          </Section>
          <Section value="environment" title="Environment" active={environment}>
            <ChoiceRow
              label="Direction"
              value={settings.rtl ? "rtl" : "ltr"}
              options={[
                { value: "ltr", label: "LTR" },
                { value: "rtl", label: "RTL" },
              ]}
              onValueChange={(value) => set("rtl", value === "rtl")}
            />
            <WidthRow width={width} onWidthChange={(next) => onSetupChange(settings, next)} />
          </Section>
          <Section value="agent" title="Agent" active={count(guards)}>
            <ChoiceRow
              label="Agent steps"
              value={policy}
              options={policies}
              onValueChange={(value) => onPolicyChange(value as Policy)}
            />
            {rows(guards)}
          </Section>
        </Accordion>
      </div>
    </>
  );
}

export { SettingsPanel };
