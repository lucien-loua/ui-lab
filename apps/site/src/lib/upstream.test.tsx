import { act, render, screen } from "@testing-library/react";
import {
  Accordion,
  AccordionHeader,
  AccordionItem,
  AccordionPanel,
  AccordionTrigger,
} from "@ui-sdk/react/accordion";
import { createAgent } from "@ui-sdk/react/agent";
import { AlertDialog, AlertDialogTrigger } from "@ui-sdk/react/alert-dialog";
import { Checkbox, CheckboxGroup } from "@ui-sdk/react/checkbox";
import { Collapsible, CollapsibleTrigger } from "@ui-sdk/react/collapsible";
import { Dialog, DialogTrigger } from "@ui-sdk/react/dialog";
import { Drawer, DrawerTrigger } from "@ui-sdk/react/drawer";
import { Input } from "@ui-sdk/react/input";
import {
  Menu,
  MenuContent,
  MenuContextTrigger,
  MenuItem,
  MenuSub,
  MenuSubContent,
  MenuSubTrigger,
  MenuTrigger,
} from "@ui-sdk/react/menu";
import { Popover, PopoverTrigger } from "@ui-sdk/react/popover";
import { Radio, RadioGroup } from "@ui-sdk/react/radio";
import { SegmentedControl, SegmentedControlItem } from "@ui-sdk/react/segmented-control";
import { Slider, SliderControl, SliderThumb, SliderTrack } from "@ui-sdk/react/slider";
import { Textarea } from "@ui-sdk/react/textarea";
import { createToggleGroupController, Toggle, ToggleGroup } from "@ui-sdk/react/toggle";
import { describe, expect, test, vi } from "vite-plus/test";

// ui-sdk alone, without the lab's wrappers. Each test states what ui-sdk should do and is marked
// `fails` while it doesn't: when one starts passing, its protection in components/ui can go.
// jsdom can't judge what is hidden, so only state and callbacks are asserted here.
const agent = createAgent();

async function step(ref: string, action: string, ...args: unknown[]) {
  let ok = false;
  await act(async () => {
    ok = (await agent.act({ steps: [{ ref, action, args }] })).ok;
  });
  return ok;
}

const attribute = (element: HTMLElement, name: string) => element.getAttribute(name);

describe("a disabled trigger keeps an agent out", () => {
  test.fails.each([
    ["Popover", Popover, PopoverTrigger],
    ["Dialog", Dialog, DialogTrigger],
    ["Drawer", Drawer, DrawerTrigger],
    ["AlertDialog", AlertDialog, AlertDialogTrigger],
    ["Collapsible", Collapsible, CollapsibleTrigger],
    ["Menu", Menu, MenuTrigger],
  ] as const)("%s", async (_, Component, ComponentTrigger) => {
    const opened = vi.fn();
    const Root = Component as React.FC<React.PropsWithChildren<{ onOpenChange: () => void }>>;
    const Trigger = ComponentTrigger as React.FC<React.PropsWithChildren<{ disabled: boolean }>>;
    render(
      <Root onOpenChange={opened}>
        <Trigger disabled>Settings</Trigger>
      </Root>,
    );
    await step("Settings", "setOpen", true);
    expect(opened).not.toHaveBeenCalled();
  });

  test.fails("a menu's context area", async () => {
    const opened = vi.fn();
    render(
      <Menu onOpenChange={opened}>
        <MenuContextTrigger disabled>Files</MenuContextTrigger>
        <MenuContent>
          <MenuItem>Wipe</MenuItem>
        </MenuContent>
      </Menu>,
    );
    const menu = agent.snapshot().find((entry) => entry.component === "menu" && !entry.offPage);
    await step(menu?.ref ?? "", "setOpen", true);
    expect(opened).not.toHaveBeenCalled();
  });

  test.fails("a submenu", async () => {
    const opened = vi.fn();
    render(
      <Menu>
        <MenuTrigger>File</MenuTrigger>
        <MenuContent>
          <MenuSub onOpenChange={opened}>
            <MenuSubTrigger disabled>More</MenuSubTrigger>
            <MenuSubContent>
              <MenuItem>Purge</MenuItem>
            </MenuSubContent>
          </MenuSub>
        </MenuContent>
      </Menu>,
    );
    await step("File", "setOpen", true);
    await step("More", "setOpen", true);
    expect(opened).not.toHaveBeenCalled();
  });
});

describe("ToggleGroup", () => {
  function group(props: { multiple?: boolean; deselectable?: boolean; defaultValue?: string[] }) {
    const controller = createToggleGroupController();
    render(
      <ToggleGroup aria-label="Formats" controller={controller} {...props}>
        <Toggle value="a">A</Toggle>
        <Toggle value="b">B</Toggle>
      </ToggleGroup>,
    );
    return controller;
  }

  test.fails("keeps a disabled toggle pressed", async () => {
    render(
      <ToggleGroup multiple aria-label="Formats" defaultValue={["a"]}>
        <Toggle value="a" disabled>
          A
        </Toggle>
      </ToggleGroup>,
    );
    await step("Formats", "setValue", []);
    expect(attribute(screen.getByRole("button"), "aria-pressed")).toBe("true");
  });

  test.fails.each(["setValue", "toggle"])("runs a toggle's own cancel on %s", async (action) => {
    render(
      <ToggleGroup multiple aria-label="Formats">
        <Toggle value="a" onPressedChange={(_, details) => details.cancel()}>
          A
        </Toggle>
      </ToggleGroup>,
    );
    await step("Formats", action, action === "toggle" ? "a" : ["a"]);
    expect(attribute(screen.getByRole("button"), "aria-pressed")).toBe("false");
  });

  test.fails("refuses toggle with an unknown value (vercel-labs/ui#1553)", async () => {
    const controller = group({ defaultValue: ["a"], deselectable: false });
    await step("Formats", "toggle", "nope");
    expect(controller.getValue()).toEqual(["a"]);
  });

  test.fails("keeps one pressed with deselectable false (vercel-labs/ui#1553)", async () => {
    const controller = group({ defaultValue: ["a"], deselectable: false });
    await step("Formats", "setValue", []);
    expect(controller.getValue()).toEqual(["a"]);
  });

  test.fails("doesn't press a value twice (vercel-labs/ui#1553)", async () => {
    const controller = group({ multiple: true });
    await step("Formats", "setValue", ["a", "a"]);
    expect(controller.getValue()).toEqual(["a"]);
  });
});

describe("a single choice stays checked", () => {
  const choices = [
    ["RadioGroup", RadioGroup, Radio, ["b"], "#1547"],
    ["RadioGroup", RadioGroup, Radio, "", "#1554"],
    ["SegmentedControl", SegmentedControl, SegmentedControlItem, ["b"], "#1554"],
    ["SegmentedControl", SegmentedControl, SegmentedControlItem, "", "#1554"],
  ] as const;

  test.fails.each(choices)("%s refuses %j (%s)", async (...row) => {
    const [, Component, Option, value] = row;
    const Group = Component as React.FC<
      React.PropsWithChildren<{ "aria-label": string; defaultValue: string }>
    >;
    const Item = Option as React.FC<{ value: string; "aria-label": string }>;
    render(
      <Group aria-label="Period" defaultValue="a">
        <Item value="a" aria-label="A" />
        <Item value="b" aria-label="B" />
      </Group>,
    );
    await step("Period", "setValue", value);
    expect(attribute(screen.getByRole("radio", { name: "A" }), "aria-checked")).toBe("true");
  });
});

describe("text and numbers", () => {
  test.fails.each([
    ["Input", Input],
    ["Textarea", Textarea],
  ] as const)("%s refuses what nobody can type (vercel-labs/ui#1546)", async (_, Component) => {
    const changed = vi.fn();
    const Field = Component as React.FC<{
      "aria-label": string;
      maxLength: number;
      onValueChange: () => void;
    }>;
    render(<Field aria-label="Code" maxLength={4} onValueChange={changed} />);
    await step("Code", "setValue", "too long");
    expect(changed).not.toHaveBeenCalled();
  });

  test.fails("a single Slider refuses an object", async () => {
    const changed = vi.fn();
    render(
      <Slider aria-label="Volume" defaultValue={50} onValueChange={changed}>
        <SliderControl>
          <SliderTrack />
          <SliderThumb />
        </SliderControl>
      </Slider>,
    );
    await step("Volume", "setValue", {});
    expect(changed).not.toHaveBeenCalled();
  });
});

describe("agent results", () => {
  test.fails("a press fails when the menu item's action rejects (vercel-labs/ui#1561)", async () => {
    const run = () => Promise.reject(new Error("Server said no"));
    render(
      <Menu>
        <MenuTrigger>Actions</MenuTrigger>
        <MenuContent>
          <MenuItem onSelect={run}>Duplicate</MenuItem>
        </MenuContent>
      </Menu>,
    );
    const result = await agent.act({
      steps: [{ ref: "Actions", action: "press", args: ["Duplicate"] }],
    });
    expect(result.ok).toBe(false);
  });
});

describe("not reported yet", () => {
  test.fails("CheckboxGroup doesn't check a value twice", async () => {
    const changed = vi.fn();
    render(
      <CheckboxGroup aria-label="Channels" onValueChange={(value) => changed(value)}>
        <Checkbox value="a" aria-label="A" />
      </CheckboxGroup>,
    );
    await step("Channels", "setValue", ["a", "a"]);
    expect(changed).toHaveBeenCalledWith(["a"]);
  });

  function accordion(onValueChange?: (value: unknown, details: { cancel: () => void }) => void) {
    render(
      <Accordion aria-label="Account" role="group" onValueChange={onValueChange}>
        <AccordionItem value="a">
          <AccordionHeader>
            <AccordionTrigger>Alerts</AccordionTrigger>
          </AccordionHeader>
          <AccordionPanel />
        </AccordionItem>
      </Accordion>,
    );
  }

  test.fails("Accordion fails a canceled open", async () => {
    accordion((_, details) => details.cancel());
    expect(await step("Account", "open", "a")).toBe(false);
  });
});
