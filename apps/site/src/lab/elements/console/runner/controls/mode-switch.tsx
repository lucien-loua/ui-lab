import {
  SegmentedControl,
  SegmentedControlIndicator,
  SegmentedControlItem,
} from "@/components/ui/segmented-control";
import { useRunner } from "@/lab/elements/console/runner/context";
import { isMode } from "@/lab/elements/console/shared/runs";

const ModeSwitch = () => {
  const { state, actions } = useRunner();
  return (
    <SegmentedControl
      aria-label="Bridge method"
      className="shrink-0"
      value={state.mode}
      onValueChange={(value) => {
        if (isMode(value)) {
          actions.setMode(value);
        }
      }}
    >
      <SegmentedControlIndicator />
      <SegmentedControlItem value="act" className="font-mono">
        act()
      </SegmentedControlItem>
      <SegmentedControlItem value="query" className="font-mono">
        query()
      </SegmentedControlItem>
    </SegmentedControl>
  );
};

export { ModeSwitch };
