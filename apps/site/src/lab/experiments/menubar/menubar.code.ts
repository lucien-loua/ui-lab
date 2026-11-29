import type { Settings } from "@/lab/types";

const menubarCode = (settings: Settings) => {
  const wrapper = ['className="flex w-72 flex-col items-start gap-6"', settings.rtl && 'dir="rtl"']
    .filter(Boolean)
    .join(" ");
  const fileOpen = settings.cancel
    ? `
          onOpenChange={(_, details) => {
            if (details.source === "agent") details.cancel();
          }}`
    : "";

  return `import { useState } from "react";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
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

const recent = ["Q3 roadmap", "Launch checklist"];

function ApplicationMenus() {
  const [last, setLast] = useState("Nothing yet");
  const [ruler, setRuler] = useState(true);
  const [appearance, setAppearance] = useState("light");
  return (
    <div ${wrapper}>
      <Menubar aria-label="Application"${settings.disabled ? " disabled" : ""}>
        <Menu onAction={setLast}${fileOpen}>
          <MenuTrigger>File</MenuTrigger>
          <MenuContent align="start" className="min-w-48">
            <MenuItem value="New document">New document</MenuItem>
            <MenuSub>
              <MenuSubTrigger>Open recent</MenuSubTrigger>
              <MenuSubContent>
                {recent.map((name) => (
                  <MenuItem key={name} value={\`Open \${name}\`}>
                    {name}
                  </MenuItem>
                ))}
              </MenuSubContent>
            </MenuSub>
            <MenuSeparator />
            <MenuItem value="Delete document"${settings.confirm ? ' data-agent-confirm="Deletes the document"' : ""}>
              Delete document
            </MenuItem>
          </MenuContent>
        </Menu>
        <Menu onAction={setLast}>
          <MenuTrigger${settings.editDisabled ? " disabled" : ""}>Edit</MenuTrigger>
          <MenuContent align="start" className="min-w-48">
            <MenuItem value="Undo">Undo</MenuItem>
            <MenuItem value="Redo" disabled>
              Redo
            </MenuItem>
          </MenuContent>
        </Menu>
        <Menu onAction={setLast}>
          <MenuTrigger>View</MenuTrigger>
          <MenuContent align="start" className="min-w-48">
            <MenuCheckboxItem value="Show ruler" checked={ruler} onCheckedChange={setRuler}>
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
      <Field>
        <FieldLabel>Last action</FieldLabel>
        <Input readOnly value={last} />
      </Field>
      <Field>
        <FieldLabel>Ruler</FieldLabel>
        <Input readOnly value={ruler ? "Shown" : "Hidden"} />
      </Field>
      <Field>
        <FieldLabel>Appearance</FieldLabel>
        <Input readOnly value={appearance === "dark" ? "Dark" : "Light"} />
      </Field>
    </div>
  );
}

export { ApplicationMenus };
`;
};

export { menubarCode };
