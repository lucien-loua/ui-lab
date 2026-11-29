import type { Settings } from "@/lab/types";

const toggleCode = (settings: Settings) => {
  const formatting = [
    "multiple",
    'aria-label="Formatting"',
    "value={format}",
    settings.groupDisabled && "disabled",
    settings.confirm && 'data-agent-confirm="Changes the formatting"',
    ...(settings.cancel
      ? [
          "onValueChange={(value, details) => {",
          '  if (details.source === "agent") details.cancel();',
          "  else setFormat(value);",
          "}}",
        ]
      : ["onValueChange={setFormat}"]),
  ].filter(Boolean);
  const off = settings.groupDisabled ? " disabled" : "";

  return `import {
  PushPinIcon,
  TextAlignCenterIcon,
  TextAlignLeftIcon,
  TextAlignRightIcon,
  TextBIcon,
  TextItalicIcon,
  TextUnderlineIcon,
} from "@phosphor-icons/react";
import { useState } from "react";
import { Toggle, ToggleGroup, ToggleIcon } from "@/components/ui/toggle";

function Formatting() {
  const [format, setFormat] = useState(["underline"]);
  const [alignment, setAlignment] = useState(["start"]);

  return (
    <div className="flex w-72 flex-col gap-4"${settings.rtl ? ' dir="rtl"' : ""}>
      <ToggleGroup
${formatting.map((line) => `        ${line}`).join("\n")}
      >
        <Toggle value="bold" size="icon" aria-label="Bold">
          <ToggleIcon>
            <TextBIcon />
          </ToggleIcon>
        </Toggle>
        <Toggle value="italic" size="icon" aria-label="Italic">
          <ToggleIcon>
            <TextItalicIcon />
          </ToggleIcon>
        </Toggle>
        <Toggle value="underline" size="icon" aria-label="Underline"${settings.disabled ? " disabled" : ""}>
          <ToggleIcon>
            <TextUnderlineIcon />
          </ToggleIcon>
        </Toggle>
      </ToggleGroup>
      <ToggleGroup
        deselectable={false}
        aria-label="Alignment"
        value={alignment}${settings.groupDisabled ? "\n        disabled" : ""}
        onValueChange={setAlignment}
      >
        <Toggle value="start" size="icon" aria-label="Align start">
          <ToggleIcon mirror>
            <TextAlignLeftIcon />
          </ToggleIcon>
        </Toggle>
        <Toggle value="center" size="icon" aria-label="Align center">
          <ToggleIcon>
            <TextAlignCenterIcon />
          </ToggleIcon>
        </Toggle>
        <Toggle value="end" size="icon" aria-label="Align end">
          <ToggleIcon mirror>
            <TextAlignRightIcon />
          </ToggleIcon>
        </Toggle>
      </ToggleGroup>
      <Toggle className="self-start"${off}>
        <ToggleIcon>
          <PushPinIcon />
        </ToggleIcon>
        Pin
      </Toggle>
    </div>
  );
}

export { Formatting };
`;
};

export { toggleCode };
