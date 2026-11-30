import { Hint } from "@/components/hint";
import { Accordion } from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import {
  ScrollArea,
  ScrollAreaContent,
  ScrollAreaScrollbar,
  ScrollAreaThumb,
  ScrollAreaViewport,
} from "@/components/ui/scroll-area";
import { isPolicy } from "@/lab/agent/use-bridge";
import type { Policy } from "@/lab/agent/use-bridge";
import { useLab } from "@/lab/context";
import { ChoiceRow } from "@/lab/elements/inspector/settings/choice-row";
import { Section } from "@/lab/elements/inspector/settings/section";
import { SwitchRow } from "@/lab/elements/inspector/settings/switch-row";
import { WidthRow } from "@/lab/elements/inspector/settings/width-row";
import { PaneHeader } from "@/lab/elements/inspector/shared/pane-header";
import { guards } from "@/lab/lib/guards";
import type { Control } from "@/lab/types";

const policies: { value: Policy; label: string }[] = [
  { value: "allow", label: "Allow" },
  { value: "ask", label: "Ask me" },
  { value: "refuse", label: "Refuse" },
];

const Settings = () => {
  const { state, actions, meta } = useLab();
  const { settings, width, policy } = state;
  const { controls } = meta.experiment;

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
      <PaneHeader title={`${active} active`}>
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
      </PaneHeader>
      <ScrollArea className="min-h-0 flex-1">
        <ScrollAreaViewport className="scroll-fade-y">
          <ScrollAreaContent>
            <Accordion
              multiple
              aria-label="Settings"
              defaultValue={["component", "environment", "agent"]}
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
                  onValueChange={(value) => {
                    set("rtl", value === "rtl");
                  }}
                />
                <WidthRow
                  width={width}
                  onWidthChange={(next) => {
                    actions.setSetup({ settings, width: next });
                  }}
                  onWidthPreview={(next) => {
                    actions.previewWidth(next);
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
          </ScrollAreaContent>
        </ScrollAreaViewport>
        <ScrollAreaScrollbar orientation="vertical">
          <ScrollAreaThumb />
        </ScrollAreaScrollbar>
      </ScrollArea>
    </>
  );
};

export { Settings };
