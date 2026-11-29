import type { Settings } from "@/lab/types";

const indent = (text: string, spaces: number) => text.replaceAll(/^(?=.)/gmu, " ".repeat(spaces));

const toolbarCode = (settings: Settings) => {
  const root = [
    'aria-label="Formatting"',
    settings.vertical && 'orientation="vertical"',
    settings.disabled && "disabled",
    settings.confirm && 'data-agent-confirm="Changes the document"',
    settings.secret && "data-agent-secret",
    settings.rtl && 'dir="rtl"',
  ].filter(Boolean);

  return `import { Toggle, ToggleGroup } from "@/components/ui/toggle";
import {
  Toolbar,
  ToolbarButton,
  ToolbarGroup,
  ToolbarInput,
  ToolbarLink,
  ToolbarSeparator,
} from "@/components/ui/toolbar";

function Formatting() {
  const report = (action: string) => console.log(action);
  return (
    <Toolbar
${indent(root.join("\n"), 6)}
    >
        <ToolbarGroup aria-label="History"${settings.groupDisabled ? " disabled" : ""}>
          <ToolbarButton onClick={() => report("Undo")}>Undo</ToolbarButton>
          <ToolbarButton onClick={() => report("Redo")}>Redo</ToolbarButton>
        </ToolbarGroup>
        <ToolbarSeparator />
        <ToggleGroup
          aria-label="Alignment"
          defaultValue={["left"]}
          deselectable={false}
          onValueChange={([value]) => report(\`Align \${value}\`)}
        >
          <Toggle value="left">Left</Toggle>
          <Toggle value="right">Right</Toggle>
        </ToggleGroup>
        <Toggle onPressedChange={(pressed) => report(pressed ? "Bold on" : "Bold off")}>Bold</Toggle>
        <ToolbarSeparator />
        <ToolbarInput
          aria-label="Find"
          placeholder="Find…"
          maxLength={20}
          onValueChange={(value) => report(\`Find \${value}\`)}
        />
        <ToolbarLink href="/help">Help</ToolbarLink>
    </Toolbar>
  );
}

export { Formatting };
`;
};

export { toolbarCode };
