import { useState } from "react";
import { Toggle, ToggleGroup } from "@/components/ui/toggle";
import {
  Toolbar,
  ToolbarButton,
  ToolbarGroup,
  ToolbarInput,
  ToolbarLink,
  ToolbarSeparator,
} from "@/components/ui/toolbar";
import { Result } from "@/lab/result";
import type { BenchProps } from "@/lab/types";

const ToolbarBench = ({ settings, confirm, onChange }: BenchProps) => {
  const [last, setLast] = useState("Nothing yet");
  const report = (action: string) => {
    setLast(action);
  };
  // A press can't be canceled; a change of value can.
  const change = (action: string, details: Parameters<BenchProps["onChange"]>[0]) => {
    if (onChange(details)) {
      setLast(action);
    }
  };
  return (
    <div className="flex max-w-full flex-col items-center gap-4">
      <Toolbar
        aria-label="Formatting"
        orientation={settings.vertical ? "vertical" : "horizontal"}
        disabled={settings.disabled}
        data-agent-confirm={confirm}
      >
        <ToolbarGroup aria-label="History" disabled={settings.groupDisabled}>
          <ToolbarButton
            onClick={() => {
              report("Undo");
            }}
          >
            Undo
          </ToolbarButton>
          <ToolbarButton
            onClick={() => {
              report("Redo");
            }}
          >
            Redo
          </ToolbarButton>
        </ToolbarGroup>
        <ToolbarSeparator />
        <ToggleGroup
          aria-label="Alignment"
          defaultValue={["left"]}
          deselectable={false}
          onValueChange={([value], details) => {
            change(`Align ${value}`, details);
          }}
        >
          <Toggle value="left">Left</Toggle>
          <Toggle value="right">Right</Toggle>
        </ToggleGroup>
        <Toggle
          onPressedChange={(pressed, details) => {
            change(pressed ? "Bold on" : "Bold off", details);
          }}
        >
          Bold
        </Toggle>
        <ToolbarSeparator />
        <ToolbarInput
          aria-label="Find"
          placeholder="Find…"
          maxLength={20}
          onValueChange={(value, details) => {
            change(`Find ${value}`, details);
          }}
        />
        <ToolbarLink
          href="#help"
          // The bench stays on the lab: the link only says it was followed.
          onClick={(event) => {
            event.preventDefault();
            report("Help");
          }}
        >
          Help
        </ToolbarLink>
      </Toolbar>
      <Result label="Last action" value={last} className="w-72 max-w-full" />
    </div>
  );
};

export { ToolbarBench };
