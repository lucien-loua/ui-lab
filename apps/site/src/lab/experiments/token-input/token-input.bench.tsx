import type { TokenInputValue } from "@ui-sdk/react/token-input";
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
import { Result } from "@/lab/experiments/result";
import type { BenchProps } from "@/lab/types";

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

const read = (value: TokenInputValue) =>
  value.map((part) => (typeof part === "string" ? part : `[${part.type}:${part.value}]`)).join("");

const TokenInputBench = ({ settings, confirm, onChange }: BenchProps) => {
  const [value, setValue] = useState<TokenInputValue>(draft);
  return (
    <Field className="w-72 in-data-sized:w-full" disabled={settings.disabled}>
      <FieldLabel>Message</FieldLabel>
      <TokenInput
        value={value}
        disabled={settings.disabled}
        readOnly={settings.readOnly}
        required={settings.required}
        name="message"
        onValueChange={(next, details) => {
          if (onChange(details)) {
            setValue(next);
          }
        }}
        renderToken={(token) => (
          <TokenInputToken>
            {token.label}
            <TokenInputTokenRemove />
          </TokenInputToken>
        )}
      >
        <TokenInputEditor placeholder="Type @ to mention an agent…" data-agent-confirm={confirm} />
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
      <Result label="Sends" value={read(value)} className="mt-2" />
    </Field>
  );
};

export { TokenInputBench, draft };
