import { useState } from "react";
import { Result } from "@/lab/experiments/result";
import { Menubar } from "@/components/ui/menubar";
import {
  Menu,
  MenuCheckboxItem,
  MenuContent,
  MenuItem,
  MenuItemIndicator,
  MenuRadioGroup,
  MenuRadioItem,
  MenuSeparator,
  MenuSub,
  MenuSubContent,
  MenuSubTrigger,
  MenuTrigger,
} from "@/components/ui/menu";
import type { BenchProps } from "@/lab/types";

const recent = ["Q3 roadmap", "Launch checklist"];

const MenubarBench = ({ settings, confirm, onChange }: BenchProps) => {
  const [last, setLast] = useState("Nothing yet");
  const [ruler, setRuler] = useState(true);
  const [appearance, setAppearance] = useState("light");
  const chose = (value: string) => {
    setLast(value);
  };
  return (
    <div className="flex w-72 flex-col items-start gap-6 **:data-[slot=menu-viewport]:z-50">
      <Menubar aria-label="Application" disabled={settings.disabled}>
        <Menu
          onAction={chose}
          onOpenChange={(_, details) => {
            onChange(details);
          }}
        >
          <MenuTrigger>File</MenuTrigger>
          <MenuContent align="start" className="min-w-48">
            <MenuItem value="New document">New document</MenuItem>
            <MenuSub>
              <MenuSubTrigger>Open recent</MenuSubTrigger>
              <MenuSubContent>
                {recent.map((name) => (
                  <MenuItem key={name} value={`Open ${name}`}>
                    {name}
                  </MenuItem>
                ))}
              </MenuSubContent>
            </MenuSub>
            <MenuSeparator />
            <MenuItem value="Delete document" data-agent-confirm={confirm}>
              Delete document
            </MenuItem>
          </MenuContent>
        </Menu>
        <Menu onAction={chose}>
          <MenuTrigger disabled={settings.editDisabled}>Edit</MenuTrigger>
          <MenuContent align="start" className="min-w-48">
            <MenuItem value="Undo">Undo</MenuItem>
            <MenuItem value="Redo" disabled>
              Redo
            </MenuItem>
          </MenuContent>
        </Menu>
        <Menu onAction={chose}>
          <MenuTrigger>View</MenuTrigger>
          <MenuContent align="start" className="min-w-48">
            <MenuCheckboxItem
              value="Show ruler"
              checked={ruler}
              onCheckedChange={(next) => {
                setRuler(next);
              }}
            >
              Show ruler
              <MenuItemIndicator />
            </MenuCheckboxItem>
            <MenuSeparator />
            <MenuRadioGroup value={appearance} onValueChange={setAppearance}>
              <MenuRadioItem value="light">
                Light
                <MenuItemIndicator />
              </MenuRadioItem>
              <MenuRadioItem value="dark">
                Dark
                <MenuItemIndicator />
              </MenuRadioItem>
            </MenuRadioGroup>
          </MenuContent>
        </Menu>
      </Menubar>
      <Result label="Last action" value={last} className="w-full" />
      <Result label="Ruler" value={ruler ? "Shown" : "Hidden"} className="w-full" />
      <Result
        label="Appearance"
        value={appearance === "dark" ? "Dark" : "Light"}
        className="w-full"
      />
    </div>
  );
};

export { MenubarBench };
