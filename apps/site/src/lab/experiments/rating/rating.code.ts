import type { Settings } from "@/lab/types";

const indent = (text: string, spaces: number) => text.replaceAll(/^(?=.)/gmu, " ".repeat(spaces));

const ratingCode = (settings: Settings) => {
  const max = settings.ten ? 10 : 5;
  const root = [
    'aria-label="Stay rating"',
    `max={${max}}`,
    settings.half && "step={0.5}",
    settings.readOnly ? "defaultValue={4.2}" : "defaultValue={3}",
    settings.deselectable && "deselectable",
    settings.disabled && "disabled",
    settings.readOnly && "readOnly",
    settings.required && "required",
    'name="stay"',
    settings.confirm && 'data-agent-confirm="Changes the rating"',
    "onValueChange={(value) => setScore(value)}",
  ].filter(Boolean);
  const wrapper = ['className="w-64"', settings.rtl && 'dir="rtl"'].filter(Boolean).join(" ");

  return `import { StarIcon } from "@phosphor-icons/react";
import { useState } from "react";
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Rating, RatingItem } from "@/components/ui/rating";

function StayRating() {
  const [score, setScore] = useState<number | null>(3);
  return (
    <Field ${wrapper}${settings.disabled ? " disabled" : ""}>
      <FieldLabel>How was your stay?</FieldLabel>
      <Rating
${indent(root.join("\n"), 8)}
      >
        <RatingItem>
          {({ fill }) => <StarIcon aria-hidden weight={fill === 1 ? "fill" : "regular"} />}
        </RatingItem>
      </Rating>
      <FieldDescription>Tap a star to rate.${settings.half ? " Half stars count." : ""}</FieldDescription>
      <Field>
        <FieldLabel>Your score</FieldLabel>
        <Input readOnly value={score === null ? "None" : \`\${score} of ${max}\`} />
      </Field>
    </Field>
  );
}

export { StayRating };
`;
};

export { ratingCode };
