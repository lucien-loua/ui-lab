import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Radio, RadioGroup, RadioIndicator } from "@/components/ui/radio";
import { Switch, SwitchThumb } from "@/components/ui/switch";
import type { BenchProps } from "@/lab/types";

const LabelBench = ({ settings, confirm, onChange }: BenchProps) => (
  <div className="flex w-72 flex-col gap-3 in-data-sized:w-full">
    <div className="flex flex-col gap-2">
      <Label htmlFor="label-email">
        {settings.overlap ? "Email" : "Personal email"}
        {/* The field says it is required: the star is for the eyes. */}
        <span aria-hidden>*</span>
        {settings.hintInside && (
          <span className="font-normal text-muted-foreground">we never share it</span>
        )}
      </Label>
      <Input
        id="label-email"
        type="email"
        required
        data-agent-confirm={confirm}
        onValueChange={(_, details) => {
          onChange(details);
        }}
      />
    </div>
    <div className="flex flex-col gap-2">
      <Label htmlFor="label-work">Work email</Label>
      <Input
        id="label-work"
        type="email"
        onValueChange={(_, details) => {
          onChange(details);
        }}
      />
    </div>
    <div className="flex items-center gap-4">
      {/* A plain `<label>` can't name a group: this one does. */}
      <Label htmlFor="label-plan">Plan</Label>
      <RadioGroup
        id="label-plan"
        defaultValue="free"
        className="flex gap-4"
        onValueChange={(_, details) => {
          onChange(details);
        }}
      >
        {["Free", "Pro"].map((plan) => (
          <Label key={plan} className="font-normal">
            <Radio value={plan.toLowerCase()}>
              <RadioIndicator />
            </Radio>
            {plan}
          </Label>
        ))}
      </RadioGroup>
    </div>
    <div className="flex items-center justify-between gap-4">
      <Label htmlFor="label-updates">Product updates</Label>
      <Switch
        id="label-updates"
        onCheckedChange={(_, details) => {
          onChange(details);
        }}
      >
        <SwitchThumb />
      </Switch>
    </div>
  </div>
);

export { LabelBench };
