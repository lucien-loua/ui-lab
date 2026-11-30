import { useState } from "react";
import { Field, FieldLabel } from "@/components/ui/field";
import {
  TriggerMenu,
  TriggerMenuContent,
  TriggerMenuEmpty,
  TriggerMenuInput,
  TriggerMenuItem,
  TriggerMenuList,
} from "@/components/ui/trigger-menu";
import { Result } from "@/lab/experiments/result";
import type { BenchProps } from "@/lab/types";

const triggers = [
  {
    char: "@",
    items: [
      { value: "claude", label: "Claude" },
      { value: "codex", label: "Codex" },
      { value: "cursor", label: "Cursor" },
      { value: "gemini", label: "Gemini" },
    ],
  },
  {
    char: "/",
    boundary: "start" as const,
    items: [
      { value: "review", label: "review" },
      { value: "summarize", label: "summarize" },
      { value: "deploy", label: "deploy", disabled: true },
    ],
  },
];

const isOption = (item: unknown): item is { value: string; label: string; disabled?: boolean } =>
  typeof item === "object" && item !== null && "value" in item && "label" in item;

const Message = ({ settings, confirm, onChange }: BenchProps) => {
  const [text, setText] = useState(settings.readOnly ? "Release notes are ready." : "");
  const [chosen, setChosen] = useState("Nothing");
  return (
    <Field className="w-72 in-data-sized:w-full" disabled={settings.disabled}>
      <FieldLabel>Message</FieldLabel>
      <TriggerMenu
        triggers={triggers}
        onSelect={(value) => {
          setChosen(value);
        }}
        onOpenChange={(open, details) => {
          if (open) {
            onChange(details);
          }
        }}
      >
        <TriggerMenuInput
          placeholder="Type @ for an agent, / for a command"
          value={text}
          onChange={(event) => {
            setText(event.target.value);
          }}
          readOnly={settings.readOnly}
          required={settings.required}
          data-agent-confirm={confirm}
          onValueChange={(_, details) => {
            onChange(details);
          }}
        />
        <TriggerMenuContent>
          <TriggerMenuEmpty>No match</TriggerMenuEmpty>
          <TriggerMenuList>
            {(state) =>
              state.items.filter(isOption).map((item) => (
                <TriggerMenuItem
                  key={item.value}
                  value={item.value}
                  label={item.label}
                  disabled={item.disabled}
                >
                  {item.label}
                </TriggerMenuItem>
              ))
            }
          </TriggerMenuList>
        </TriggerMenuContent>
      </TriggerMenu>
      <Result label="Chosen" value={chosen} />
    </Field>
  );
};

const TriggerMenuBench = (props: BenchProps) => (
  <Message key={String(props.settings.readOnly ?? false)} {...props} />
);

export { TriggerMenuBench };
