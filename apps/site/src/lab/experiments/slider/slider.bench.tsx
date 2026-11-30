import { useState } from "react";
import type { BenchProps } from "@/lab/types";
import { Result } from "@/lab/experiments/result";
import { Field, FieldLabel } from "@/components/ui/field";
import {
  Slider,
  SliderControl,
  SliderIndicator,
  SliderThumb,
  SliderTrack,
  SliderValue,
} from "@/components/ui/slider";

const SliderBench = ({ settings, confirm, onChange }: BenchProps) => {
  const [saved, setSaved] = useState("Nothing yet");
  const shared = { disabled: settings.disabled, readOnly: settings.readOnly };

  return (
    <div className="flex w-72 flex-col gap-8">
      <Field className="relative">
        <FieldLabel>Volume</FieldLabel>
        <Slider
          {...shared}
          name="volume"
          defaultValue={50}
          step={settings.step ? 10 : 1}
          onValueChange={(_, details) => {
            onChange(details);
          }}
          onValueCommit={(value) => {
            setSaved(`Volume ${String(value)}`);
          }}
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
      <Field className="relative" data-agent-confirm={confirm}>
        <FieldLabel>Budget</FieldLabel>
        <Slider
          {...shared}
          name="budget"
          defaultValue={[200, 600]}
          max={1000}
          step={10}
          minStepsBetweenThumbs={5}
          locale="en-US"
          format={{ style: "currency", currency: "USD", maximumFractionDigits: 0 }}
          onValueChange={(_, details) => {
            onChange(details);
          }}
          onValueCommit={(value) => {
            setSaved(`Budget ${[value].flat().join(" to ")}`);
          }}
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
      <Result label="Last save" value={saved} />
    </div>
  );
};

export { SliderBench };
