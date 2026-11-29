import type { Settings } from "@/lab/types";

const sliderCode = (settings: Settings) => {
  const shared = [settings.disabled && "disabled", settings.readOnly && "readOnly"].filter(Boolean);
  const lines = (props: (string | false | undefined)[]) =>
    [...shared, ...props]
      .filter(Boolean)
      .map((prop) => `\n          ${String(prop)}`)
      .join("");
  const cancel = settings.cancel
    ? [
        "onValueChange={(_, details) => {",
        '  if (details.source === "agent") details.cancel();',
        "}}",
      ]
    : [];

  return `import { useState } from "react";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  Slider,
  SliderControl,
  SliderIndicator,
  SliderThumb,
  SliderTrack,
  SliderValue,
} from "@/components/ui/slider";

function Preferences() {
  const [saved, setSaved] = useState("Nothing yet");

  return (
    <div className="flex w-72 flex-col gap-8"${settings.rtl ? ' dir="rtl"' : ""}>
      <Field className="relative">
        <FieldLabel>Volume</FieldLabel>
        <Slider${lines([
          'name="volume"',
          "defaultValue={50}",
          settings.step && "step={10}",
          ...cancel,
          `onValueCommit={(value) => setSaved(\`Volume \${String(value)}\`)}`,
        ])}
        >
          <SliderValue className="absolute inset-e-0 top-0 leading-none" />
          <SliderControl>
            <SliderTrack>
              <SliderIndicator />
              <SliderThumb />
            </SliderTrack>
          </SliderControl>
        </Slider>
      </Field>
      <Field className="relative"${settings.confirm ? ' data-agent-confirm="Changes the budget"' : ""}>
        <FieldLabel>Budget</FieldLabel>
        <Slider${lines([
          'name="budget"',
          "defaultValue={[200, 600]}",
          "max={1000}",
          "step={10}",
          "minStepsBetweenThumbs={5}",
          'locale="en-US"',
          'format={{ style: "currency", currency: "USD", maximumFractionDigits: 0 }}',
          ...cancel,
          `onValueCommit={(value) => setSaved(\`Budget \${[value].flat().join(" to ")}\`)}`,
        ])}
        >
          <SliderValue className="absolute inset-e-0 top-0 leading-none" />
          <SliderControl>
            <SliderTrack>
              <SliderIndicator />
              <SliderThumb index={0} aria-label="Lowest price" />
              <SliderThumb index={1} aria-label="Highest price" />
            </SliderTrack>
          </SliderControl>
        </Slider>
      </Field>
      <Field className="gap-0.5">
        <FieldLabel className="font-normal text-muted-foreground">Last save</FieldLabel>
        <Input readOnly value={saved} className="h-6 bg-transparent px-0 text-sm font-medium" />
      </Field>
    </div>
  );
}

export { Preferences };
`;
};

export { sliderCode };
