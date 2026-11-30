import type { Settings } from "@/lab/types";

const labelCode = (settings: Settings) => {
  const wrapper = [
    'className="flex w-72 flex-col gap-3"',
    settings.rtl && 'dir="rtl"',
    settings.secret && "data-agent-secret",
  ]
    .filter(Boolean)
    .join(" ");
  const name = settings.overlap ? "Email" : "Personal email";
  const hint = settings.hintInside
    ? '\n          <span className="font-normal text-muted-foreground">we never share it</span>'
    : "";
  const confirm = settings.confirm ? ' data-agent-confirm="Changes your email"' : "";

  return `import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Radio, RadioGroup, RadioIndicator } from "@/components/ui/radio";
import { Switch, SwitchThumb } from "@/components/ui/switch";

function Account() {
  return (
    <div ${wrapper}>
      <div className="flex flex-col gap-2">
        <Label htmlFor="email">
          ${name}
          <span aria-hidden>*</span>${hint}
        </Label>
        <Input id="email" type="email" required${confirm} />
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="work">Work email</Label>
        <Input id="work" type="email" />
      </div>
      <div className="flex items-center gap-4">
        <Label htmlFor="plan">Plan</Label>
        <RadioGroup id="plan" defaultValue="free" className="flex gap-4">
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
        <Label htmlFor="updates">Product updates</Label>
        <Switch id="updates">
          <SwitchThumb />
        </Switch>
      </div>
    </div>
  );
}

export { Account };
`;
};

export { labelCode };
