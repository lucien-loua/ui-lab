import { act, fireEvent, render, screen } from "@testing-library/react";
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
import { Resizable, ResizableHandle, ResizablePanel } from "@ui-sdk/react/resizable";
import { ScrollArea, ScrollAreaScrollToEnd, ScrollAreaViewport } from "@ui-sdk/react/scroll-area";
import { Slider, SliderControl, SliderThumb, SliderTrack } from "@ui-sdk/react/slider";
import { Tree, TreeGroup, TreeItem, TreeItemLabel } from "@ui-sdk/react/tree";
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

describe("a disabled trigger keeps an agent out (vercel-labs/ui#1656)", () => {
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
  it.fails("keeps a disabled toggle pressed (vercel-labs/ui#1659)", async () => {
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

  it.fails.each(["setValue", "toggle"])(
    "runs a toggle's own cancel on %s (vercel-labs/ui#1660)",
    async (action) => {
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
    },
  );
});

describe("text and numbers", () => {
  it.fails.each([[{}], [true], [[]]])(
    "a single Slider refuses %j (vercel-labs/ui#1653)",
    async (value) => {
      const changed = vi.fn<() => void>();
      render(
        <Slider aria-label="Volume" defaultValue={50} onValueChange={changed}>
          <SliderControl>
            <SliderTrack />
            <SliderThumb />
          </SliderControl>
        </Slider>,
      );
      await step("Volume", "setValue", value);
      expect(changed).not.toHaveBeenCalled();
    },
  );
});

describe("other components", () => {
  it.fails("an agent can write in a ToolbarInput (vercel-labs/ui#1655)", async () => {
    render(
      <Toolbar aria-label="Text">
        <ToolbarInput aria-label="Find" />
      </Toolbar>,
    );
    await expect(step("Find", "setValue", "title")).resolves.toBe(true);
  });

  it.fails("an agent can write in a TriggerMenuInput (vercel-labs/ui#1655)", async () => {
    render(
      <TriggerMenu triggers={[{ char: "@" }]}>
        <TriggerMenuInput aria-label="Message" />
      </TriggerMenu>,
    );
    await expect(step("Message", "setValue", "Hi")).resolves.toBe(true);
  });

  it.fails("an agent can reach a ScrollAreaScrollToEnd (vercel-labs/ui#1655)", () => {
    render(
      <ScrollArea>
        <ScrollAreaViewport aria-label="Notes">Notes</ScrollAreaViewport>
        <ScrollAreaScrollToEnd>Jump to end</ScrollAreaScrollToEnd>
      </ScrollArea>,
    );
    expect(agent.snapshot().map((item) => item.label)).toContain("Jump to end");
  });

  it.fails("Waterfall refuses to expand a span with no children in setExpanded (vercel-labs/ui#1654)", async () => {
    render(
      <Waterfall
        aria-label="Trace"
        items={[...spans, { value: "deploy", label: "deploy", start: 900, duration: 120 }]}
      />,
    );
    await expect(step("Trace", "setExpanded", ["deploy"])).resolves.toBe(false);
  });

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

  it.fails("a disabled Tooltip stays closed for an agent, as it does for a person (vercel-labs/ui#1656)", async () => {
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

  it.fails("TriggerMenu leaves a read-only field as it is (vercel-labs/ui#1658)", async () => {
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

  it.fails("a disabled ResizableHandle keeps its place against an agent (vercel-labs/ui#1657)", async () => {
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

  it.fails("a disabled HoverCard stays closed for an agent, as it does for a person (vercel-labs/ui#1656)", async () => {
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
});

describe("not promised by the docs", () => {
  it.fails("a ToggleGroup that keeps one pressed refuses an agent's empty list", async () => {
    const controller = renderGroup({ defaultValue: ["a"], deselectable: false });
    await step("Formats", "setValue", []);
    expect(controller.getValue()).toStrictEqual(["a"]);
  });

  it.fails.each(["setExpanded", "setChecked"])(
    "a Tree written as parts refuses a name no item has in %s",
    async (action) => {
      const changed = vi.fn<(values: unknown) => void>();
      renderSource(changed);
      await step("Files", action, ["nope"]);
      expect(changed).not.toHaveBeenCalled();
    },
  );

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

  it.fails("an agent reads how long a Waterfall's span lasts", () => {
    render(<Waterfall aria-label="Trace" items={spans} />);
    const snapshot = agent.snapshot().find((item) => item.label === "Trace");
    expect(JSON.stringify(snapshot?.items)).toContain("240");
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
