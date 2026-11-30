import { PlayIcon } from "@phosphor-icons/react";
import { useShortcut } from "@ui-sdk/react/shortcuts";
import { useRef } from "react";
import { Hint } from "@/components/hint";
import { Button } from "@/components/ui/button";
import { useRunner } from "@/lab/elements/console/runner/context";

const RunButton = () => {
  const { state, actions } = useRunner();
  const button = useRef<HTMLButtonElement>(null);

  useShortcut(
    "mod+enter",
    () => {
      button.current?.click();
    },
    { description: "Run the console input" },
  );

  return (
    <Hint label={state.mode === "act" ? "Run the steps" : "Run the query"} shortcut="mod+enter">
      <Button
        ref={button}
        disabled={state.running}
        focusableWhenDisabled
        onClick={async () => {
          await actions.run(state.mode, state.source);
        }}
      >
        <PlayIcon aria-hidden weight="fill" data-icon="inline-start" />
        Run
      </Button>
    </Hint>
  );
};

export { RunButton };
