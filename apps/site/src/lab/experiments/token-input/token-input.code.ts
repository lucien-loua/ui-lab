import type { Settings } from "@/lab/types";

const tokenInputCode = (settings: Settings) => {
  const root = [
    "value={value}",
    settings.disabled && "disabled",
    settings.readOnly && "readOnly",
    settings.required && "required",
    'name="message"',
    "onValueChange={(next) => setValue(next)}",
  ].filter(Boolean);
  const editor = [
    'placeholder="Type @ to mention an agent…"',
    settings.confirm && 'data-agent-confirm="Edits your message"',
  ]
    .filter(Boolean)
    .join(" ");
  const wrapper = [
    'className="w-72"',
    settings.rtl && 'dir="rtl"',
    settings.secret && "data-agent-secret",
    settings.disabled && "disabled",
  ]
    .filter(Boolean)
    .join(" ");

  return `import type { TokenInputValue } from "@ui-sdk/react/token-input";
import { useState } from "react";
import { Field, FieldLabel } from "@/components/ui/field";
import {
  TokenInput,
  TokenInputEditor,
  TokenInputToken,
  TokenInputTokenRemove,
} from "@/components/ui/token-input";
import {
  TriggerMenu,
  TriggerMenuContent,
  TriggerMenuEmpty,
  TriggerMenuItem,
  TriggerMenuList,
} from "@/components/ui/trigger-menu";

const draft: TokenInputValue = [
  "Ask ",
  { type: "mention", value: "claude", label: "Claude", id: "draft-claude" },
  " about the launch.",
];

const agents = [
  { value: "claude", label: "Claude" },
  { value: "codex", label: "Codex" },
  { value: "cursor", label: "Cursor" },
  { value: "gemini", label: "Gemini" },
];

function Message() {
  const [value, setValue] = useState<TokenInputValue>(draft);
  return (
    <Field ${wrapper}>
      <FieldLabel>Message</FieldLabel>
      <TokenInput
${root.map((line) => `        ${line}`).join("\n")}
        renderToken={(token) => (
          <TokenInputToken>
            {token.label}
            <TokenInputTokenRemove />
          </TokenInputToken>
        )}
      >
        <TokenInputEditor ${editor} />
        <TriggerMenu triggers={[{ char: "@", type: "mention" }]}>
          <TriggerMenuContent>
            <TriggerMenuEmpty>No agent found</TriggerMenuEmpty>
            <TriggerMenuList>
              {agents.map((agent) => (
                <TriggerMenuItem key={agent.value} value={agent.value} label={agent.label}>
                  {agent.label}
                </TriggerMenuItem>
              ))}
            </TriggerMenuList>
          </TriggerMenuContent>
        </TriggerMenu>
      </TokenInput>
    </Field>
  );
}

export { Message };
`;
};

export { tokenInputCode };
