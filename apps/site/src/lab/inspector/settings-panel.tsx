import { useLab } from "@/lab/context";
import { useId, useMemo, useState, useSyncExternalStore } from "react";
import { z } from "zod";
import { Hint } from "@/components/layout/hint";
import { PaneToolbar } from "@/components/layout/pane-toolbar";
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
import type { Control } from "@/lab/types";
import { isPolicy } from "@/lab/agent/use-bridge";
import type { Policy } from "@/lab/agent/use-bridge";
import { widthLimits } from "@/lab/inspector/width";
import { guards } from "@/lab/guards";

const policies: { value: Policy; label: string }[] = [
  { value: "allow", label: "Allow" },
  { value: "ask", label: "Ask me" },
  { value: "refuse", label: "Refuse" },
];

const sectionsKey = "lab-settings-sections";
const allSections = ["component", "environment", "agent"];
const sectionsSchema = z.array(z.string());

const sectionListeners = new Set<() => void>();
// Where the choice lives when the browser blocks storage, until the next reload.
let sectionsInMemory: string | null = null;

const readSections = () => {
  try {
    return localStorage.getItem(sectionsKey) ?? sectionsInMemory;
  } catch {
    return sectionsInMemory;
  }
};

const subscribeSections = (onChange: () => void) => {
  sectionListeners.add(onChange);
  addEventListener("storage", onChange);
  return () => {
    sectionListeners.delete(onChange);
    removeEventListener("storage", onChange);
  };
};

// An unreadable entry leaves every section open.
const parseSections = (saved: string | null) => {
  if (saved === null) {
    return allSections;
  }
  try {
    const parsed = sectionsSchema.safeParse(JSON.parse(saved));
    return parsed.success ? parsed.data : allSections;
  } catch {
    return allSections;
  }
};

const saveSections = (sections: string[]) => {
  sectionsInMemory = JSON.stringify(sections);
  try {
    localStorage.setItem(sectionsKey, sectionsInMemory);
  } catch {
    // Kept in memory, see above.
  }
  for (const listener of sectionListeners) {
    listener();
  }
};

const SwitchRow = ({
  control,
  checked,
  onCheckedChange,
}: {
  control: Control;
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
}) => {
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
};

// One choice among a few, named on the start side.
const ChoiceRow = ({
  label,
  value,
  options,
  onValueChange,
}: {
  label: string;
  value: string;
  options: { value: string; label: string }[];
  onValueChange: (value: string) => void;
}) => (
  <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-1.5">
    <span className="text-xs">{label}</span>
    <SegmentedControl
      aria-label={label}
      value={value}
      onValueChange={(next) => {
        if (next !== null && next !== "") {
          onValueChange(next);
        }
      }}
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

const WidthRow = ({
  width,
  onWidthChange,
}: {
  width: number | null;
  onWidthChange: (width: number | null) => void;
}) => {
  // What is being typed, applied once committed.
  const [draft, setDraft] = useState(width);
  const [applied, setApplied] = useState(width);
  const [revision, setRevision] = useState(0);
  // A width applied from outside, like Auto or a reset, replaces what was being typed.
  if (applied !== width) {
    setApplied(width);
    setDraft(width);
  }

  return (
    <>
      <ChoiceRow
        label="Width"
        value={width === null ? "auto" : "custom"}
        options={[
          { value: "auto", label: "Auto" },
          { value: "custom", label: "Custom" },
        ]}
        onValueChange={(value) => {
          onWidthChange(value === "auto" ? null : widthLimits.initial);
        }}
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
          onValueCommit={(value) => {
            if (value !== null) {
              onWidthChange(value);
            }
          }}
        >
          <div className="flex items-center justify-end gap-2">
            <NumberInputGroup className="w-32">
              <NumberInputDecrement aria-label="Narrower" />
              <NumberInputControl
                aria-label="Width in pixels"
                // An emptied field shows the applied width again: Auto is the choice above.
                onBlur={(event) => {
                  if (event.currentTarget.value.trim()) {
                    return;
                  }
                  // The number input commits the empty text after this handler, so start over.
                  setTimeout(() => {
                    setDraft(width);
                    setRevision((count) => count + 1);
                  }, 0);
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
};

const Section = ({
  value,
  title,
  active,
  children,
}: {
  value: string;
  title: string;
  active: number;
  children: React.ReactNode;
}) => (
  <AccordionItem value={value} className="last:border-b">
    <AccordionHeader>
      <AccordionTrigger variant="section">
        <span className="flex-1">{title}</span>
        {active > 0 && (
          <span className="bg-primary px-1 text-primary-foreground tabular-nums">
            {active}
            <span className="sr-only"> active</span>
          </span>
        )}
      </AccordionTrigger>
    </AccordionHeader>
    <AccordionPanel>{children}</AccordionPanel>
  </AccordionItem>
);

const SettingsPanel = () => {
  const { state, actions, meta } = useLab();
  const { settings, width, policy } = state;
  const { controls } = meta.experiment;
  const saved = useSyncExternalStore(subscribeSections, readSections, () => null);
  const open = useMemo(() => parseSections(saved), [saved]);

  const count = (items: { key: string }[]) => items.filter((item) => settings[item.key]).length;
  const environment = Number(settings.rtl ?? false) + Number(width !== null);
  const active = count([...controls, ...guards]) + environment;
  const set = (key: string, on: boolean) => {
    actions.setSetup({ settings: { ...settings, [key]: on }, width });
    if (on && controls.some((control) => control.key === key && control.needsHeight === true)) {
      actions.closePanel();
    }
  };
  const rows = (items: Control[]) =>
    items.map((control) => (
      <SwitchRow
        key={control.key}
        control={control}
        checked={settings[control.key] ?? false}
        onCheckedChange={(on) => {
          set(control.key, on);
        }}
      />
    ));

  return (
    <>
      <PaneToolbar title={`${active} active`}>
        <Hint label="Turn every setting off" shortcut="shift+r">
          <Button
            variant="ghost"
            className="aria-disabled:opacity-50"
            aria-disabled={active === 0 || undefined}
            onClick={() => {
              actions.resetSetup();
            }}
          >
            Reset
          </Button>
        </Hint>
      </PaneToolbar>
      {/* relative: the switches' hidden inputs are absolute, and must scroll with this list. */}
      <div className="relative min-h-0 flex-1 overflow-y-auto scrollbar-none scroll-fade-y">
        <Accordion multiple aria-label="Settings" value={open} onValueChange={saveSections}>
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
              onValueChange={(value) => {
                set("rtl", value === "rtl");
              }}
            />
            <WidthRow
              width={width}
              onWidthChange={(next) => {
                actions.setSetup({ settings, width: next });
              }}
            />
          </Section>
          <Section value="agent" title="Agent" active={count(guards)}>
            <ChoiceRow
              label="Agent steps"
              value={policy}
              options={policies}
              onValueChange={(value) => {
                if (isPolicy(value)) {
                  actions.setPolicy(value);
                }
              }}
            />
            {rows(guards)}
          </Section>
        </Accordion>
      </div>
    </>
  );
};

export { SettingsPanel };
