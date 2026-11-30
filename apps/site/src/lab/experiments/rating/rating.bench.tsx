import { StarIcon } from "@phosphor-icons/react";
import { useState } from "react";
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field";
import { Rating, RatingItem } from "@/components/ui/rating";
import { Result } from "@/lab/experiments/result";
import type { BenchProps } from "@/lab/types";

const StayRating = ({ settings, confirm, onChange }: BenchProps) => {
  const [score, setScore] = useState<number | null>(3);
  const max = settings.ten ? 10 : 5;
  const readout = () => {
    if (settings.readOnly) {
      return "4.2";
    }
    return score === null ? "None" : `${String(score)} of ${String(max)}`;
  };
  return (
    <Field className="w-64 in-data-sized:w-full" disabled={settings.disabled}>
      <FieldLabel>How was your stay?</FieldLabel>
      <Rating
        aria-label="Stay rating"
        max={max}
        step={settings.half ? 0.5 : 1}
        defaultValue={settings.readOnly ? 4.2 : 3}
        deselectable={settings.deselectable}
        disabled={settings.disabled}
        readOnly={settings.readOnly}
        required={settings.required}
        name="stay"
        data-agent-confirm={confirm}
        onValueChange={(value, details) => {
          if (!onChange(details)) {
            return;
          }
          setScore(value);
        }}
      >
        <RatingItem>
          {({ fill }) => <StarIcon aria-hidden weight={fill === 1 ? "fill" : "regular"} />}
        </RatingItem>
      </Rating>
      <FieldDescription>
        {settings.half ? "Tap a star to rate. Half stars count." : "Tap a star to rate."}
      </FieldDescription>
      <Result label="Your score" value={readout()} className="mt-2" />
    </Field>
  );
};

const RatingBench = (props: BenchProps) => (
  <StayRating
    key={[props.settings.ten, props.settings.half, props.settings.readOnly].join("-")}
    {...props}
  />
);

export { RatingBench };
