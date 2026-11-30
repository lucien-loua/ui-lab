import {
  Select,
  SelectContent,
  SelectItem,
  SelectItemIndicator,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useLab } from "@/lab/context";
import { useRunner } from "@/lab/elements/console/runner/context";
import { format, modeOf } from "@/lab/elements/console/shared/examples";
import type { Example } from "@/lab/types";

const ExamplePicker = () => {
  const lab = useLab();
  const { state, actions } = useRunner();
  const { controls } = lab.meta.experiment;
  const examples = lab.meta.experiment.examples.filter((example) => modeOf(example) === state.mode);
  const current = examples.find((example) => format(example) === state.source);

  const turns = (example: Example, on: boolean) => {
    const labels = Object.entries(example.settings ?? {})
      .filter(([, value]) => value === on)
      .map(([key]) => controls.find((control) => control.key === key)?.label ?? key);
    return labels.length > 0 ? ` Turns ${on ? "on" : "off"} ${labels.join(", ")}.` : "";
  };

  return (
    <Select
      items={examples.map(({ label }) => ({ value: label, label }))}
      value={current?.label ?? null}
      onValueChange={(label) => {
        const example = examples.find((item) => item.label === label);
        if (!example) {
          return;
        }
        if (example.settings) {
          lab.actions.setSetup({
            settings: { ...lab.state.settings, ...example.settings },
            width: lab.state.width,
          });
        }
        actions.edit(state.mode, format(example));
      }}
      placeholder="Custom"
    >
      <SelectTrigger aria-label="Example" className="max-w-full min-w-0">
        <span className="text-foreground/60">Example</span>
        <SelectValue />
      </SelectTrigger>
      <SelectContent className="w-72">
        {examples.map((example) => (
          <SelectItem key={example.label} value={example.label} label={example.label}>
            <span className="flex min-w-0 flex-col">
              <span>{example.label}</span>
              <span className="text-xs text-muted-foreground">
                {example.description}
                {turns(example, true)}
                {turns(example, false)}
              </span>
            </span>
            <SelectItemIndicator />
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
};

export { ExamplePicker };
