import { cn } from "cn";
import {
  PushPinIcon,
  TextAlignCenterIcon,
  TextAlignLeftIcon,
  TextAlignRightIcon,
  TextBIcon,
  TextItalicIcon,
  TextUnderlineIcon,
} from "@phosphor-icons/react";
import { useState } from "react";
import type { BenchProps } from "@/lab/types";
import { Toggle, ToggleGroup, ToggleIcon } from "@/components/ui/toggle";

const formats = [
  { value: "bold", label: "Bold", icon: TextBIcon, style: "font-bold" },
  { value: "italic", label: "Italic", icon: TextItalicIcon, style: "italic" },
  { value: "underline", label: "Underline", icon: TextUnderlineIcon, style: "underline" },
];

const alignments = [
  { value: "start", label: "Align start", icon: TextAlignLeftIcon, style: "text-start" },
  { value: "center", label: "Align center", icon: TextAlignCenterIcon, style: "text-center" },
  { value: "end", label: "Align end", icon: TextAlignRightIcon, style: "text-end" },
];

const ToggleBench = ({ settings, confirm, onChange }: BenchProps) => {
  // Underline starts pressed, so disabling it shows that nobody can release it.
  const [format, setFormat] = useState(["underline"]);
  const [alignment, setAlignment] = useState(["start"]);
  // A disabled Underline is shown pressed, even if it was released while enabled.
  const shown = settings.disabled ? [...new Set([...format, "underline"])] : format;
  const styles = [...formats, ...alignments]
    .filter(({ value }) => shown.includes(value) || alignment.includes(value))
    .map(({ style }) => style);

  return (
    <div className="flex w-72 flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <ToggleGroup
          multiple
          aria-label="Formatting"
          value={shown}
          disabled={settings.groupDisabled}
          data-agent-confirm={confirm}
          onValueChange={(value, details) => {
            if (onChange(details)) {
              setFormat(value);
            }
          }}
        >
          {formats.map((item) => (
            <Toggle
              key={item.value}
              value={item.value}
              size="icon"
              aria-label={item.label}
              disabled={item.value === "underline" && settings.disabled}
            >
              <ToggleIcon>
                <item.icon />
              </ToggleIcon>
            </Toggle>
          ))}
        </ToggleGroup>
        <ToggleGroup
          deselectable={false}
          aria-label="Alignment"
          value={alignment}
          disabled={settings.groupDisabled}
          onValueChange={setAlignment}
        >
          {alignments.map((item) => (
            <Toggle key={item.value} value={item.value} size="icon" aria-label={item.label}>
              <ToggleIcon mirror={item.value !== "center"}>
                <item.icon />
              </ToggleIcon>
            </Toggle>
          ))}
        </ToggleGroup>
      </div>
      <p className={cn("border-y py-4 text-sm", styles.join(" "))}>Ship the notes before Friday.</p>
      <Toggle className="self-start" disabled={settings.groupDisabled}>
        <ToggleIcon>
          <PushPinIcon />
        </ToggleIcon>
        Pin
      </Toggle>
    </div>
  );
};

export { ToggleBench, alignments, formats };
