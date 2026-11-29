import type { Settings } from "@/lab/types";

const menuCode = (settings: Settings) => {
  const off = settings.disabled ? " disabled" : "";
  const mark = settings.confirm ? ' data-agent-confirm="Deletes the project"' : "";
  const cancel = settings.cancel
    ? `
        onOpenChange={(_, details) => {
          if (details.source === "agent") details.cancel();
        }}`
    : "";
  const wrapper = [
    'className="flex w-72 flex-col items-start gap-6"',
    settings.rtl && 'dir="rtl"',
    settings.secret && "data-agent-secret",
  ]
    .filter(Boolean)
    .join(" ");

  return `import { DotsThreeIcon } from "@phosphor-icons/react";
import { useState } from "react";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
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

// Replace with your request. It rejects when it fails.
const duplicate = () => new Promise((resolve) => setTimeout(resolve, 600));

function ProjectActions() {
  const [outcome, setOutcome] = useState("Nothing yet");
  const [grid, setGrid] = useState(false);
  const [sort, setSort] = useState("name");

  return (
    <div ${wrapper}>
      <Menu${cancel}
      >
        <MenuTrigger${off}>
          <DotsThreeIcon aria-hidden weight="bold" />
          Actions
        </MenuTrigger>
        <MenuContent align="start" className="min-w-48">
          <MenuItem
            onSelect={async () => {
              setOutcome("Duplicating");
              try {
                await duplicate();
              } catch (error) {
                setOutcome("Couldn't duplicate. Try again.");
                throw error;
              }
              setOutcome("Duplicated");
            }}
          >
            Duplicate
          </MenuItem>
          <MenuItem${settings.archived ? " disabled" : ""} onSelect={() => setOutcome("Archived")}>
            Archive
          </MenuItem>
          <MenuSub>
            <MenuSubTrigger>Share</MenuSubTrigger>
            <MenuSubContent>
              <MenuItem onSelect={() => setOutcome("Link emailed")}>Email link</MenuItem>
            </MenuSubContent>
          </MenuSub>
          <MenuSeparator />
          <MenuCheckboxItem
            value="grid"
            checked={grid}
            onCheckedChange={(checked) => {
              setGrid(checked);
              setOutcome(checked ? "Grid shown" : "Grid hidden");
            }}
          >
            Show grid
            <MenuItemIndicator />
          </MenuCheckboxItem>
          <MenuSeparator />
          <MenuRadioGroup
            aria-label="Order"
            value={sort}
            onValueChange={(value) => {
              setSort(value);
              setOutcome(\`Sorted by \${value}\`);
            }}
          >
            <MenuRadioItem value="name">
              By name
              <MenuItemIndicator />
            </MenuRadioItem>
            <MenuRadioItem value="date">
              By date
              <MenuItemIndicator />
            </MenuRadioItem>
          </MenuRadioGroup>
          <MenuSeparator />
          <MenuItem destructive${mark} onSelect={() => setOutcome("Deleted")}>
            Delete
          </MenuItem>
        </MenuContent>
      </Menu>
      <Field>
        <FieldLabel>Outcome</FieldLabel>
        <Input readOnly value={outcome} />
      </Field>
    </div>
  );
}

export { ProjectActions };
`;
};

export { menuCode };
