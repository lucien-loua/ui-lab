import { DotsThreeIcon } from "@phosphor-icons/react";
import { useState } from "react";
import type { BenchProps } from "@/lab/types";
import { Result } from "@/lab/result";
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
import { wait } from "@/lib/wait";

const saveDelay = 600;

const MenuBench = ({ settings, confirm, onChange }: BenchProps) => {
  const [outcome, setOutcome] = useState("Nothing yet");
  const [grid, setGrid] = useState(false);
  const [sort, setSort] = useState("name");

  return (
    // A sheet covers the window from its own viewport, which the lab's panels would paint over.
    <div className="flex w-72 flex-col items-start gap-6 **:data-[slot=menu-viewport]:z-50">
      <Menu
        onOpenChange={(_, details) => {
          onChange(details);
        }}
      >
        <MenuTrigger disabled={settings.disabled}>
          <DotsThreeIcon aria-hidden weight="bold" />
          Actions
        </MenuTrigger>
        <MenuContent align="start" className="min-w-48">
          <MenuItem
            onSelect={async () => {
              setOutcome("Duplicating");
              await wait(saveDelay);
              if (settings.fails) {
                setOutcome("Couldn't duplicate. Try again.");
                throw new Error("Couldn't duplicate");
              }
              setOutcome("Duplicated");
            }}
          >
            Duplicate
          </MenuItem>
          <MenuItem
            disabled={settings.archived}
            onSelect={() => {
              setOutcome("Archived");
            }}
          >
            Archive
          </MenuItem>
          <MenuSub>
            <MenuSubTrigger>Share</MenuSubTrigger>
            <MenuSubContent>
              <MenuItem
                onSelect={() => {
                  setOutcome("Link emailed");
                }}
              >
                Email link
              </MenuItem>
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
              setOutcome(`Sorted by ${value}`);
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
          <MenuItem
            destructive
            data-agent-confirm={confirm}
            onSelect={() => {
              setOutcome("Deleted");
            }}
          >
            Delete
          </MenuItem>
        </MenuContent>
      </Menu>
      <Result label="Outcome" value={outcome} />
    </div>
  );
};

export { MenuBench };
