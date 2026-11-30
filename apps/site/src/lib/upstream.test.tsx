import { act, fireEvent, render, screen } from "@testing-library/react";
import {
  Accordion,
  AccordionHeader,
  AccordionItem,
  AccordionPanel,
  AccordionTrigger,
} from "@ui-sdk/react/accordion";
import { createAgent } from "@ui-sdk/react/agent";
import { AlertDialog, AlertDialogTrigger } from "@ui-sdk/react/alert-dialog";
import { Avatar, AvatarFallback, AvatarImage } from "@ui-sdk/react/avatar";
import { Calendar } from "@ui-sdk/react/calendar";
import { Carousel, CarouselViewport } from "@ui-sdk/react/carousel";
import { Checkbox, CheckboxGroup } from "@ui-sdk/react/checkbox";
import { Collapsible, CollapsibleTrigger } from "@ui-sdk/react/collapsible";
import { Command, CommandInput, CommandItem, CommandList } from "@ui-sdk/react/command";
import { Dialog, DialogTrigger } from "@ui-sdk/react/dialog";
import { Drawer, DrawerTrigger } from "@ui-sdk/react/drawer";
import { FileInput } from "@ui-sdk/react/file-input";
import { HoverCard, HoverCardContent, HoverCardTrigger } from "@ui-sdk/react/hover-card";
import {
  ImageCropper,
  ImageCropperImage,
  ImageCropperSelection,
  ImageCropperViewport,
} from "@ui-sdk/react/image-cropper";
import { Input } from "@ui-sdk/react/input";
import { Listbox, ListboxItem } from "@ui-sdk/react/listbox";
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
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from "@ui-sdk/react/navigation-menu";
import { Pagination } from "@ui-sdk/react/pagination";
import {
  PasswordInput,
  PasswordInputControl,
  PasswordInputToggle,
} from "@ui-sdk/react/password-input";
import { Popover, PopoverTrigger } from "@ui-sdk/react/popover";
import { Meter, MeterLabel } from "@ui-sdk/react/meter";
import { Progress, ProgressLabel } from "@ui-sdk/react/progress";
import { Rating, RatingItem } from "@ui-sdk/react/rating";
import { Radio, RadioGroup } from "@ui-sdk/react/radio";
import { Resizable, ResizableHandle, ResizablePanel } from "@ui-sdk/react/resizable";
import { ScrollArea, ScrollAreaScrollToEnd, ScrollAreaViewport } from "@ui-sdk/react/scroll-area";
import { SegmentedControl, SegmentedControlItem } from "@ui-sdk/react/segmented-control";
import { Slider, SliderControl, SliderThumb, SliderTrack } from "@ui-sdk/react/slider";
import { Textarea } from "@ui-sdk/react/textarea";
import { Tree, TreeGroup, TreeItem, TreeItemLabel } from "@ui-sdk/react/tree";
import { TokenInput, TokenInputEditor } from "@ui-sdk/react/token-input";
import {
  TriggerMenu,
  TriggerMenuContent,
  TriggerMenuInput,
  TriggerMenuItem,
  TriggerMenuList,
} from "@ui-sdk/react/trigger-menu";
import { Toolbar, ToolbarInput, ToolbarLink } from "@ui-sdk/react/toolbar";
import { Tooltip, TooltipContent, TooltipTrigger } from "@ui-sdk/react/tooltip";
import { createToggleGroupController, Toggle, ToggleGroup } from "@ui-sdk/react/toggle";
import { Waterfall } from "@ui-sdk/react/waterfall";
import { describe, expect, it, vi } from "vite-plus/test";

// ui-sdk alone, without the lab's wrappers. Each test states what the lab expects of ui-sdk and is
// marked `fails` while it doesn't: when one starts passing, the lab's workaround or note about it
// can go. Most are defects; those under "not promised by the docs" ask for more than its docs say.
// jsdom can't judge what is hidden, so only state and callbacks are asserted here.
const agent = createAgent();

const step = async (ref: string, action: string, ...args: unknown[]) => {
  let ok = false;
  await act(async () => {
    const result = await agent.act({ steps: [{ ref, action, args }] });
    ({ ok } = result);
  });
  return ok;
};

const attribute = (element: HTMLElement, name: string) => element.getAttribute(name);

const renderGroup = (props: {
  multiple?: boolean;
  deselectable?: boolean;
  defaultValue?: string[];
}) => {
  const controller = createToggleGroupController();
  render(
    <ToggleGroup aria-label="Formats" controller={controller} {...props}>
      <Toggle value="a">A</Toggle>
      <Toggle value="b">B</Toggle>
    </ToggleGroup>,
  );
  return controller;
};

const renderAccordion = (
  onValueChange?: (value: unknown, details: { cancel: () => void }) => void,
) => {
  render(
    <Accordion aria-label="Account" render={<fieldset />} onValueChange={onValueChange}>
      <AccordionItem value="a">
        <AccordionHeader>
          <AccordionTrigger>Alerts</AccordionTrigger>
        </AccordionHeader>
        <AccordionPanel />
      </AccordionItem>
    </Accordion>,
  );
};

const rejects = async () => await Promise.reject(new Error("Server said no"));

const renderCropper = async (onChange: (x: number, source: string) => boolean) => {
  vi.spyOn(HTMLImageElement.prototype, "naturalWidth", "get").mockReturnValue(640);
  vi.spyOn(HTMLImageElement.prototype, "naturalHeight", "get").mockReturnValue(420);
  render(
    <ImageCropper
      aria-label="Cover"
      src="/cover.png"
      onCropChange={(crop, details) => {
        if (onChange(crop.x, details.source)) {
          details.cancel();
        }
      }}
    >
      <ImageCropperViewport>
        <ImageCropperImage alt="Photo" />
        <ImageCropperSelection />
      </ImageCropperViewport>
    </ImageCropper>,
  );
  await act(async () => {
    fireEvent.load(screen.getByAltText("Photo"));
    await Promise.resolve();
  });
};

const spans = [
  {
    value: "build",
    label: "build",
    start: 0,
    duration: 900,
    children: [{ value: "types", label: "types", start: 0, duration: 240 }],
  },
];

const renderSource = (changed: (values: unknown) => void) => {
  render(
    <Tree
      aria-label="Files"
      mode="none"
      checkable
      onExpandedChange={(expanded) => {
        changed(expanded);
      }}
      onCheckedChange={(checked) => {
        changed(checked);
      }}
    >
      <TreeItem value="src">
        <TreeItemLabel>Source</TreeItemLabel>
        <TreeGroup>
          <TreeItem value="src/page.tsx">
            <TreeItemLabel>page.tsx</TreeItemLabel>
          </TreeItem>
        </TreeGroup>
      </TreeItem>
      <TreeItem value="readme.md">
        <TreeItemLabel>readme.md</TreeItemLabel>
      </TreeItem>
    </Tree>,
  );
};

describe("a disabled trigger keeps an agent out", () => {
  it.fails.each([
    ["Popover", Popover, PopoverTrigger],
    ["Dialog", Dialog, DialogTrigger],
    ["Drawer", Drawer, DrawerTrigger],
    ["AlertDialog", AlertDialog, AlertDialogTrigger],
    ["Collapsible", Collapsible, CollapsibleTrigger],
    ["Menu", Menu, MenuTrigger],
  ] as const)("%s", async (_, Component, ComponentTrigger) => {
    const opened = vi.fn<() => void>();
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

  it.fails("a menu's context area", async () => {
    const opened = vi.fn<() => void>();
    render(
      <Menu onOpenChange={opened}>
        <MenuContextTrigger disabled>Files</MenuContextTrigger>
        <MenuContent>
          <MenuItem>Wipe</MenuItem>
        </MenuContent>
      </Menu>,
    );
    const menu = agent
      .snapshot()
      .find((entry) => entry.component === "menu" && entry.offPage !== true);
    await step(menu?.ref ?? "", "setOpen", true);
    expect(opened).not.toHaveBeenCalled();
  });

  it.fails("a submenu", async () => {
    const opened = vi.fn<() => void>();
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

describe(ToggleGroup, () => {
  it.fails("keeps a disabled toggle pressed", async () => {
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

  it.fails.each(["setValue", "toggle"])("runs a toggle's own cancel on %s", async (action) => {
    render(
      <ToggleGroup multiple aria-label="Formats">
        <Toggle
          value="a"
          onPressedChange={(_, details) => {
            details.cancel();
          }}
        >
          A
        </Toggle>
      </ToggleGroup>,
    );
    await step("Formats", action, action === "toggle" ? "a" : ["a"]);
    expect(attribute(screen.getByRole("button"), "aria-pressed")).toBe("false");
  });

  it.fails("refuses toggle with an unknown value (vercel-labs/ui#1553)", async () => {
    const controller = renderGroup({ defaultValue: ["a"], deselectable: false });
    await step("Formats", "toggle", "nope");
    expect(controller.getValue()).toStrictEqual(["a"]);
  });

  it.fails("keeps one pressed with deselectable false (vercel-labs/ui#1553)", async () => {
    const controller = renderGroup({ defaultValue: ["a"], deselectable: false });
    await step("Formats", "setValue", []);
    expect(controller.getValue()).toStrictEqual(["a"]);
  });

  it.fails("doesn't press a value twice (vercel-labs/ui#1553)", async () => {
    const controller = renderGroup({ multiple: true });
    await step("Formats", "setValue", ["a", "a"]);
    expect(controller.getValue()).toStrictEqual(["a"]);
  });
});

describe("a single choice stays checked", () => {
  const choices = [
    ["RadioGroup", ["b"], "#1547", RadioGroup, Radio],
    ["RadioGroup", "", "#1554", RadioGroup, Radio],
    ["SegmentedControl", ["b"], "#1554", SegmentedControl, SegmentedControlItem],
    ["SegmentedControl", "", "#1554", SegmentedControl, SegmentedControlItem],
  ] as const;

  it.fails.each(choices)("%s refuses %j (vercel-labs/ui%s)", async (...row) => {
    const [, value, , Component, Option] = row;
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
  it.fails.each([
    ["Input", Input],
    ["Textarea", Textarea],
  ] as const)("%s refuses what nobody can type (vercel-labs/ui#1546)", async (_, Component) => {
    const changed = vi.fn<() => void>();
    const Field = Component as React.FC<{
      "aria-label": string;
      maxLength: number;
      onValueChange: () => void;
    }>;
    render(<Field aria-label="Code" maxLength={4} onValueChange={changed} />);
    await step("Code", "setValue", "too long");
    expect(changed).not.toHaveBeenCalled();
  });

  it.fails("a single Slider refuses an object", async () => {
    const changed = vi.fn<() => void>();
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
  it.fails("a press fails when the menu item's action rejects (vercel-labs/ui#1561)", async () => {
    render(
      <Menu>
        <MenuTrigger>Actions</MenuTrigger>
        <MenuContent>
          <MenuItem onSelect={rejects}>Duplicate</MenuItem>
        </MenuContent>
      </Menu>,
    );
    const result = await agent.act({
      steps: [{ ref: "Actions", action: "press", args: ["Duplicate"] }],
    });
    expect(result.ok).toBe(false);
  });
});

describe("other components", () => {
  it.fails("CheckboxGroup doesn't check a value twice", async () => {
    const changed = vi.fn<(value: string[]) => void>();
    render(
      <CheckboxGroup
        aria-label="Channels"
        onValueChange={(value) => {
          changed(value);
        }}
      >
        <Checkbox value="a" aria-label="A" />
      </CheckboxGroup>,
    );
    await step("Channels", "setValue", ["a", "a"]);
    expect(changed).toHaveBeenCalledWith(["a"]);
  });

  it.fails("a single Listbox refuses a list", async () => {
    const changed = vi.fn<(value: unknown) => void>();
    render(
      <Listbox
        aria-label="Topics"
        defaultValue="a"
        onValueChange={(value) => {
          changed(value);
        }}
      >
        <ListboxItem value="a">A</ListboxItem>
        <ListboxItem value="b">B</ListboxItem>
      </Listbox>,
    );
    await step("Topics", "setValue", ["B"]);
    expect(changed).not.toHaveBeenCalled();
  });

  it.fails.each([
    ["a file", "readme.md"],
    ["a list", ["docs"]],
  ] as const)("a Tree's expand refuses %s (vercel-labs/ui#1618)", async (_, value) => {
    const changed = vi.fn<(expanded: unknown) => void>();
    render(
      <Tree
        aria-label="Files"
        onExpandedChange={(expanded) => {
          changed(expanded);
        }}
      >
        <TreeItem value="docs">
          <TreeItemLabel>docs</TreeItemLabel>
          <TreeGroup>
            <TreeItem value="docs/a.md">
              <TreeItemLabel>a.md</TreeItemLabel>
            </TreeItem>
          </TreeGroup>
        </TreeItem>
        <TreeItem value="readme.md">
          <TreeItemLabel>readme.md</TreeItemLabel>
        </TreeItem>
      </Tree>,
    );
    await step("Files", "expand", value);
    expect(changed).not.toHaveBeenCalled();
  });

  it.fails("a Tree's setExpanded takes a text as a list of one (vercel-labs/ui#1601)", async () => {
    const changed = vi.fn<(values: unknown) => void>();
    renderSource(changed);
    await step("Files", "setExpanded", "src");
    expect(changed).toHaveBeenCalledWith(["src"]);
  });

  it.fails.each(["setExpanded", "setChecked"])(
    "a Tree's %s reads a label as its item's value (vercel-labs/ui#1617)",
    async (action) => {
      const changed = vi.fn<(values: unknown) => void>();
      renderSource(changed);
      await step("Files", action, ["Source"]);
      expect(changed).toHaveBeenCalledWith(["src"]);
    },
  );

  it.fails.each(["setExpanded", "setChecked"])(
    "a Tree's %s refuses a name no item has (vercel-labs/ui#1617)",
    async (action) => {
      const changed = vi.fn<(values: unknown) => void>();
      renderSource(changed);
      await step("Files", action, ["nope"]);
      expect(changed).not.toHaveBeenCalled();
    },
  );

  it.fails.each([
    ["true", true],
    ["a number", 3],
  ] as const)(
    "a Tree's checked stays a list when given %s (vercel-labs/ui#1601)",
    async (...row) => {
      const changed = vi.fn<(checked: unknown) => void>();
      render(
        <Tree
          aria-label="Files"
          mode="none"
          checkable
          onCheckedChange={(checked, details) => {
            changed(checked);
            details.cancel();
          }}
        >
          <TreeItem value="docs">
            <TreeItemLabel>docs</TreeItemLabel>
          </TreeItem>
          <TreeItem value="readme.md">
            <TreeItemLabel>readme.md</TreeItemLabel>
          </TreeItem>
        </Tree>,
      );
      await step("Files", "setChecked", row[1]);
      expect(changed.mock.calls.flat().every(Array.isArray)).toBe(true);
    },
  );

  it.fails("a Tree that shows one item keeps its own name (vercel-labs/ui#1602)", () => {
    render(
      <Tree aria-label="Files">
        <TreeItem value="docs">
          <TreeItemLabel>docs</TreeItemLabel>
        </TreeItem>
      </Tree>,
    );
    const shown = agent
      .snapshot()
      .find((item) => item.component === "tree" && item.offPage !== true);
    expect(shown?.label).toBe("Files");
  });

  it.fails("a disabled Tooltip stays closed for an agent, as it does for a person", async () => {
    const changed = vi.fn<(open: boolean) => void>();
    render(
      <Tooltip
        disabled
        onOpenChange={(open) => {
          changed(open);
        }}
      >
        <TooltipTrigger aria-label="Save">S</TooltipTrigger>
        <TooltipContent>Save</TooltipContent>
      </Tooltip>,
    );
    await step("Save", "setOpen", true);
    expect(changed).not.toHaveBeenCalled();
  });

  it.fails("expect reads a Progress's value, as the snapshot does (vercel-labs/ui#1604)", async () => {
    render(
      <Progress value={60}>
        <ProgressLabel>Exporting</ProgressLabel>
      </Progress>,
    );
    const snapshot = agent.snapshot().find((item) => item.label === "Exporting");
    expect(snapshot?.value).toBe(60);
    await expect(step("Exporting", "expect", 60)).resolves.toBe(true);
  });

  it.fails("expect reads a Meter's value, as the snapshot does (vercel-labs/ui#1604)", async () => {
    render(
      <Meter value={60}>
        <MeterLabel>Storage</MeterLabel>
      </Meter>,
    );
    const snapshot = agent.snapshot().find((item) => item.label === "Storage");
    expect(snapshot?.value).toBe(60);
    await expect(step("Storage", "expect", 60)).resolves.toBe(true);
  });

  it.fails.each([
    ["a score between two stars", 4.5, 1],
    ["a score between two half stars", 4.3, 0.5],
    ["a negative score", -1, 1],
  ] as const)("a Rating refuses %s (vercel-labs/ui#1605)", async (_, value, increment) => {
    const changed = vi.fn<(score: number | null) => void>();
    render(
      <Rating
        aria-label="Stay"
        step={increment}
        defaultValue={3}
        onValueChange={(score) => {
          changed(score);
        }}
      >
        <RatingItem />
      </Rating>,
    );
    await step("Stay", "setValue", value);
    expect(changed).not.toHaveBeenCalled();
  });

  it.fails.each([
    ["a text", "theme"],
    ["a number", 3],
  ] as const)(
    "a Command's pages stay a list when given %s (vercel-labs/ui#1601)",
    async (...row) => {
      const changed = vi.fn<(pages: unknown) => void>();
      render(
        <Command
          onPagesChange={(pages, details) => {
            changed(pages);
            details.cancel();
          }}
        >
          <CommandInput aria-label="Commands" />
          <CommandList>
            <CommandItem value="share">Share</CommandItem>
          </CommandList>
        </Command>,
      );
      await step("Commands", "setPages", row[1]);
      expect(changed.mock.calls.flat().every(Array.isArray)).toBe(true);
    },
  );

  it.fails("TokenInput refuses a part that is neither text nor a token (vercel-labs/ui#1598)", async () => {
    const changed = vi.fn<() => void>();
    render(
      <TokenInput
        onValueChange={(_, details) => {
          changed();
          details.cancel();
        }}
      >
        <TokenInputEditor aria-label="Message" />
      </TokenInput>,
    );
    await step("Message", "setValue", [3]);
    expect(changed).not.toHaveBeenCalled();
  });

  it.fails("TokenInput fails a canceled setValue when the value holds a token (vercel-labs/ui#1600)", async () => {
    render(
      <TokenInput
        defaultValue={[{ type: "mention", value: "ines", label: "Ines", id: "ines" }]}
        onValueChange={(_, details) => {
          details.cancel();
        }}
      >
        <TokenInputEditor aria-label="Message" />
      </TokenInput>,
    );
    await expect(step("Message", "setValue", "x")).resolves.toBe(false);
  });

  it.fails("TriggerMenu leaves a read-only field as it is", async () => {
    render(
      <TriggerMenu triggers={[{ char: "@" }]}>
        <TriggerMenuInput aria-label="Message" readOnly defaultValue="Hi " />
      </TriggerMenu>,
    );
    await step("Message", "open");
    expect(screen.getByRole<HTMLTextAreaElement>("textbox").value).toBe("Hi ");
  });

  it.fails("an insert on a closed TriggerMenu fails (vercel-labs/ui#972)", async () => {
    render(
      <TriggerMenu triggers={[{ char: "@" }]}>
        <TriggerMenuInput aria-label="Message" />
      </TriggerMenu>,
    );
    await expect(step("Message", "insert", "x")).resolves.toBe(false);
  });

  it.fails("press chooses a suggestion of a TriggerMenu (vercel-labs/ui#972)", async () => {
    render(
      <TriggerMenu triggers={[{ char: "@" }]}>
        <TriggerMenuInput aria-label="Message" />
        <TriggerMenuContent>
          <TriggerMenuList>
            <TriggerMenuItem value="codex">Codex</TriggerMenuItem>
          </TriggerMenuList>
        </TriggerMenuContent>
      </TriggerMenu>,
    );
    await step("Message", "open");
    await expect(step("Message", "press", "Codex")).resolves.toBe(true);
  });

  it.fails("an agent can press a link in a NavigationMenu panel (vercel-labs/ui#1467)", async () => {
    render(
      <NavigationMenu aria-label="Main" defaultValue="products">
        <NavigationMenuList>
          <NavigationMenuItem value="products">
            <NavigationMenuTrigger>Products</NavigationMenuTrigger>
            <NavigationMenuContent>
              <NavigationMenuLink href="#billing">Billing</NavigationMenuLink>
            </NavigationMenuContent>
          </NavigationMenuItem>
        </NavigationMenuList>
      </NavigationMenu>,
    );
    await expect(step("Billing", "press")).resolves.toBe(true);
  });

  it.fails("press follows a NavigationMenu's top-level link (vercel-labs/ui#1467)", async () => {
    const followed = vi.fn<() => void>();
    render(
      <NavigationMenu aria-label="Main">
        <NavigationMenuList>
          <NavigationMenuItem>
            <NavigationMenuLink
              href="#pricing"
              onClick={() => {
                followed();
              }}
            >
              Pricing
            </NavigationMenuLink>
          </NavigationMenuItem>
        </NavigationMenuList>
      </NavigationMenu>,
    );
    await step("Pricing", "press");
    expect(followed).toHaveBeenCalledOnce();
  });

  it.fails("NavigationMenu refuses a value no item has (vercel-labs/ui#1599)", async () => {
    render(
      <NavigationMenu aria-label="Main">
        <NavigationMenuList>
          <NavigationMenuItem value="products">
            <NavigationMenuTrigger>Products</NavigationMenuTrigger>
          </NavigationMenuItem>
        </NavigationMenuList>
      </NavigationMenu>,
    );
    await expect(step("Main", "setValue", "careers")).resolves.toBe(false);
  });

  it.fails("a disabled ResizableHandle keeps its place against an agent", async () => {
    const changed = vi.fn<(layout: number[]) => void>();
    render(
      <Resizable
        aria-label="Workspace"
        onLayoutChange={(layout) => {
          changed(layout);
        }}
      >
        <ResizablePanel defaultSize={30} collapsible>
          Files
        </ResizablePanel>
        <ResizableHandle aria-label="Resize files" disabled />
        <ResizablePanel>Editor</ResizablePanel>
      </Resizable>,
    );
    await step("Workspace", "setLayout", [60, 40]);
    expect(changed).not.toHaveBeenCalled();
  });

  it.fails("a canceled Resizable collapse fails (vercel-labs/ui#1600)", async () => {
    render(
      <Resizable
        aria-label="Workspace"
        onLayoutChange={(_, details) => {
          details.cancel();
        }}
      >
        <ResizablePanel defaultSize={30} minSize={20} collapsible>
          Files
        </ResizablePanel>
        <ResizableHandle aria-label="Resize files" />
        <ResizablePanel>Editor</ResizablePanel>
      </Resizable>,
    );
    await expect(step("Workspace", "collapse", 0)).resolves.toBe(false);
  });

  it.fails.each([
    ["a panel that can't collapse", 1],
    ["a panel it doesn't have", 5],
  ] as const)("a Resizable's collapse of %s fails (vercel-labs/ui#1618)", async (_, panel) => {
    render(
      <Resizable aria-label="Workspace">
        <ResizablePanel defaultSize={30} minSize={20} collapsible>
          Files
        </ResizablePanel>
        <ResizableHandle aria-label="Resize files" />
        <ResizablePanel>Editor</ResizablePanel>
      </Resizable>,
    );
    await expect(step("Workspace", "collapse", panel)).resolves.toBe(false);
  });

  it.fails("a disabled HoverCard stays closed for an agent, as it does for a person", async () => {
    const changed = vi.fn<(open: boolean) => void>();
    render(
      <HoverCard
        disabled
        onOpenChange={(open) => {
          changed(open);
        }}
      >
        <HoverCardTrigger href="#claude">Claude</HoverCardTrigger>
        <HoverCardContent>Profile</HoverCardContent>
      </HoverCard>,
    );
    await step("Claude", "setOpen", true);
    expect(changed).not.toHaveBeenCalled();
  });

  it.fails("an agent can press a ToolbarLink (vercel-labs/ui#1467)", async () => {
    render(
      <Toolbar aria-label="Text">
        <ToolbarLink href="#help">Help</ToolbarLink>
      </Toolbar>,
    );
    await expect(step("Help", "press")).resolves.toBe(true);
  });

  it.fails("ImageCropper refuses an incomplete crop (vercel-labs/ui#1597)", async () => {
    const sent = vi.fn<(x: number) => void>();
    await renderCropper((x, source) => {
      if (source !== "agent") {
        return false;
      }
      sent(x);
      return true;
    });
    await step("Cover", "setCrop", {});
    expect(sent).not.toHaveBeenCalled();
  });

  it.fails("a canceled ImageCropper change fails (vercel-labs/ui#1600)", async () => {
    await renderCropper((_, source) => source === "agent");
    await expect(step("Cover", "rotate")).resolves.toBe(false);
  });

  it.fails("Waterfall refuses to select a span it doesn't have (vercel-labs/ui#1606)", async () => {
    render(<Waterfall aria-label="Trace" items={spans} />);
    await expect(step("Trace", "setValue", "lint")).resolves.toBe(false);
  });

  it.fails("Waterfall refuses to expand a span it doesn't have (vercel-labs/ui#1617)", async () => {
    render(<Waterfall aria-label="Trace" items={spans} />);
    await expect(step("Trace", "setExpanded", ["lint"])).resolves.toBe(false);
  });

  it.fails.each([
    ["a span with no children", "types"],
    ["a list", ["build"]],
  ] as const)("Waterfall fails to expand %s (vercel-labs/ui#1618)", async (_, value) => {
    render(<Waterfall aria-label="Trace" items={spans} />);
    await expect(step("Trace", "expand", value)).resolves.toBe(false);
  });

  it.fails("a canceled Waterfall expand fails (vercel-labs/ui#1600)", async () => {
    render(
      <Waterfall
        aria-label="Trace"
        items={spans}
        onExpandedChange={(_, details) => {
          details.cancel();
        }}
      />,
    );
    await expect(step("Trace", "expand", "build")).resolves.toBe(false);
  });

  it.fails("an agent tells two buttons apart by the labelled region each sits in (vercel-labs/ui#1603)", () => {
    render(
      <>
        <section aria-label="Draft">
          <button type="button">Keep</button>
          <Toggle>Pin</Toggle>
        </section>
        <section aria-label="Account">
          <Toggle>Pin</Toggle>
        </section>
      </>,
    );
    const pins = agent.snapshot().filter((item) => item.offPage !== true && item.label === "Pin");
    expect(pins.map((item) => item.section)).toStrictEqual(["Draft", "Account"]);
  });

  it.fails("Accordion fails a canceled open (vercel-labs/ui#1600)", async () => {
    renderAccordion((_, details) => {
      details.cancel();
    });
    await expect(step("Account", "open", "a")).resolves.toBe(false);
  });
});

describe("not promised by the docs", () => {
  it.fails("a read-only PasswordInput lets an agent show it, as it does a person", async () => {
    render(
      <PasswordInput readOnly defaultValue="hunter2">
        <PasswordInputControl aria-label="Password" />
        <PasswordInputToggle aria-label="Show password" />
      </PasswordInput>,
    );
    await expect(step("Password", "setVisible", true)).resolves.toBe(true);
  });

  it.fails("a Command refuses to run what its query hides", async () => {
    const ran = vi.fn<(value: string) => void>();
    render(
      <Command
        defaultQuery="share"
        onAction={(value) => {
          ran(value);
        }}
      >
        <CommandInput aria-label="Commands" />
        <CommandList>
          <CommandItem value="share">Share</CommandItem>
          <CommandItem value="delete">Delete</CommandItem>
        </CommandList>
      </Command>,
    );
    await step("Commands", "run", "delete");
    expect(ran).not.toHaveBeenCalled();
  });

  it.fails("a Command refuses a page it doesn't have", async () => {
    const changed = vi.fn<(pages: string[]) => void>();
    render(
      <Command
        onPagesChange={(pages) => {
          changed(pages);
        }}
      >
        <CommandInput aria-label="Commands" />
        <CommandList>
          <CommandItem value="share">Share</CommandItem>
        </CommandList>
      </Command>,
    );
    await step("Commands", "setPages", ["nope"]);
    expect(changed).not.toHaveBeenCalled();
  });

  it.fails("expect reads a Pagination's page, as the snapshot does", async () => {
    render(<Pagination aria-label="Results" pageCount={20} defaultPage={5} />);
    const snapshot = agent.snapshot().find((item) => item.label === "Results");
    expect(snapshot?.page).toBe(5);
    await expect(step("Results", "expect", 5)).resolves.toBe(true);
  });

  it.fails("a Calendar refuses a month past its maximum, as Next does", async () => {
    const changed = vi.fn<(month: string) => void>();
    render(
      <Calendar
        aria-label="Booking"
        today="2026-10-16"
        max="2026-11-20"
        onMonthChange={(month) => {
          changed(month);
        }}
      />,
    );
    await step("Booking", "setMonth", "2027-01");
    expect(changed).not.toHaveBeenCalled();
  });

  it.fails("a read-only Calendar lets an agent turn its months, as it does a person", async () => {
    render(<Calendar aria-label="Booking" today="2026-10-16" readOnly />);
    await expect(step("Booking", "next")).resolves.toBe(true);
  });

  it.fails("expect reads a Carousel's page, as the snapshot does", async () => {
    render(
      <Carousel aria-label="Featured">
        <CarouselViewport />
      </Carousel>,
    );
    const snapshot = agent.snapshot().find((item) => item.label === "Featured");
    expect(snapshot?.page).toBe(1);
    await expect(step("Featured", "expect", 1)).resolves.toBe(true);
  });

  it.fails("expect on a File Input tells its files apart", async () => {
    render(<FileInput aria-label="Documents" defaultValue={[new File(["a"], "a.pdf")]} />);
    await expect(step("Documents", "expect", [{}])).resolves.toBe(false);
  });

  it.fails("open on a File Input refuses a file it doesn't hold", async () => {
    render(<FileInput aria-label="Documents" defaultValue={[new File(["a"], "a.pdf")]} />);
    await expect(step("Documents", "open", "nope.pdf")).resolves.toBe(false);
  });

  it.fails("Resizable refuses sizes that aren't numbers", async () => {
    render(
      <Resizable aria-label="Workspace">
        <ResizablePanel defaultSize={30} collapsible>
          Files
        </ResizablePanel>
        <ResizableHandle aria-label="Resize files" />
        <ResizablePanel>Editor</ResizablePanel>
      </Resizable>,
    );
    await expect(step("Workspace", "setLayout", ["wide", "narrow"])).resolves.toBe(false);
  });

  it.fails("expect reads a Resizable's layout, as the snapshot does", async () => {
    render(
      <Resizable aria-label="Workspace">
        <ResizablePanel defaultSize={30} collapsible>
          Files
        </ResizablePanel>
        <ResizableHandle aria-label="Resize files" />
        <ResizablePanel>Editor</ResizablePanel>
      </Resizable>,
    );
    await expect(step("Workspace", "expect", [30, 70])).resolves.toBe(true);
  });

  it.fails("an agent can write in a ToolbarInput", async () => {
    render(
      <Toolbar aria-label="Text">
        <ToolbarInput aria-label="Find" />
      </Toolbar>,
    );
    await expect(step("Find", "setValue", "title")).resolves.toBe(true);
  });

  it.fails("an agent reads how long a Waterfall's span lasts", () => {
    render(<Waterfall aria-label="Trace" items={spans} />);
    const snapshot = agent.snapshot().find((item) => item.label === "Trace");
    expect(JSON.stringify(snapshot?.items)).toContain("240");
  });

  it.fails("an agent can reach a ScrollAreaScrollToEnd", () => {
    render(
      <ScrollArea>
        <ScrollAreaViewport aria-label="Notes">Notes</ScrollAreaViewport>
        <ScrollAreaScrollToEnd>Jump to end</ScrollAreaScrollToEnd>
      </ScrollArea>,
    );
    expect(agent.snapshot().map((item) => item.label)).toContain("Jump to end");
  });

  it.fails("an agent reads the name hidden in an Avatar's fallback", () => {
    render(
      <Avatar>
        <AvatarFallback>
          <span aria-hidden="true">CL</span>
          <span>Claude</span>
        </AvatarFallback>
      </Avatar>,
    );
    expect(JSON.stringify(agent.snapshot())).toContain("Claude");
  });

  it.fails("an agent learns that an Avatar's image failed", async () => {
    render(
      <Avatar>
        <AvatarImage src="/claude.png" alt="Claude" />
        <AvatarFallback>CL</AvatarFallback>
      </Avatar>,
    );
    await act(async () => {
      fireEvent.error(screen.getByAltText("Claude"));
      await Promise.resolve();
    });
    expect(JSON.stringify(agent.snapshot())).toContain("error");
  });
});
