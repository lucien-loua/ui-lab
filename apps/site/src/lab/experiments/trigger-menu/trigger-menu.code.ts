import type { Settings } from "@/lab/types";

const indent = (text: string, spaces: number) => text.replaceAll(/^(?=.)/gmu, " ".repeat(spaces));

const triggerMenuCode = (settings: Settings) => {
  const input = [
    'placeholder="Type @ for an agent, / for a command"',
    "value={text}",
    "onChange={(event) => setText(event.target.value)}",
    settings.readOnly && "readOnly",
    settings.required && "required",
    settings.confirm && 'data-agent-confirm="Writes in your message"',
  ].filter(Boolean);
  const wrapper = [
    'className="w-72"',
    settings.rtl && 'dir="rtl"',
    settings.disabled && "disabled",
    settings.secret && "data-agent-secret",
  ]
    .filter(Boolean)
    .join(" ");

  return `import { useState } from "react";
import { Field, FieldLabel } from "@/components/ui/field";
import {
  TriggerMenu,
  TriggerMenuContent,
  TriggerMenuEmpty,
  TriggerMenuInput,
  TriggerMenuItem,
  TriggerMenuList,
} from "@/components/ui/trigger-menu";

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

function Message() {
  const [text, setText] = useState("");
  return (
    <Field ${wrapper}>
      <FieldLabel>Message</FieldLabel>
      <TriggerMenu triggers={triggers} onSelect={(value) => console.log(value)}>
        <TriggerMenuInput
${indent(input.join("\n"), 10)}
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
    </Field>
  );
}

export { Message };
`;
};

export { triggerMenuCode };
