import { Field, FieldLabel } from "@/components/ui/field";
import {
  SegmentedControl,
  SegmentedControlIndicator,
  SegmentedControlItem,
} from "@/components/ui/segmented-control";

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
  <Field className="flex-row flex-wrap items-center justify-between gap-2 px-3 py-1.5">
    <FieldLabel className="text-xs leading-4 font-normal">{label}</FieldLabel>
    <SegmentedControl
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
  </Field>
);

export { ChoiceRow };
