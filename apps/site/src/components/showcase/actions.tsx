import {
  CopyIcon,
  LinkIcon,
  PencilIcon,
  StarIcon,
  TextBIcon,
  TextItalicIcon,
  TrashIcon,
} from "@phosphor-icons/react";
import { useState } from "react";
import { Demo } from "@/components/showcase/demo";
import { Button } from "@/components/ui/button";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandGroupLabel,
  CommandInput,
  CommandItem,
  CommandItemIcon,
  CommandList,
  CommandSeparator,
  CommandShortcut,
} from "@/components/ui/command";
import {
  Menu,
  MenuCheckboxItem,
  MenuContent,
  MenuContextTrigger,
  MenuItem,
  MenuItemIndicator,
  MenuSeparator,
  MenuShortcut,
  MenuSub,
  MenuSubContent,
  MenuSubTrigger,
  MenuTrigger,
} from "@/components/ui/menu";
import { Menubar } from "@/components/ui/menubar";
import { Toast, ToastRegion, createToaster } from "@/components/ui/toast";
import { ToastAction, ToastClose, ToastDescription, ToastTitle } from "@/components/ui/toast";
import { Toggle, ToggleGroup, ToggleIcon } from "@/components/ui/toggle";
import { Toolbar, ToolbarButton, ToolbarSeparator } from "@/components/ui/toolbar";

const variants = ["default", "outline", "secondary", "ghost", "destructive", "link"] as const;

function ToastDemo() {
  const [toast] = useState(() => createToaster());
  return (
    <>
      <Button
        variant="outline"
        onClick={() =>
          toast("Event created", {
            description: "Friday, June 12 at 10:00 AM",
            action: { label: "Undo", onAction: () => {} },
          })
        }
      >
        Create event
      </Button>
      <ToastRegion toaster={toast}>
        {() => (
          <Toast>
            <ToastTitle />
            <ToastDescription />
            <ToastAction />
            <ToastClose aria-label="Dismiss" />
          </Toast>
        )}
      </ToastRegion>
    </>
  );
}

function MenuItems() {
  return (
    <>
      <MenuItem value="rename">
        <PencilIcon aria-hidden />
        Rename
        <MenuShortcut />
      </MenuItem>
      <MenuItem value="duplicate" shortcut="mod+d">
        <CopyIcon aria-hidden />
        Duplicate
        <MenuShortcut />
      </MenuItem>
      <MenuSub>
        <MenuSubTrigger>Export</MenuSubTrigger>
        <MenuSubContent>
          <MenuItem value="pdf">PDF</MenuItem>
          <MenuItem value="markdown">Markdown</MenuItem>
        </MenuSubContent>
      </MenuSub>
      <MenuCheckboxItem value="ruler" defaultChecked>
        <MenuItemIndicator />
        Show ruler
      </MenuCheckboxItem>
      <MenuSeparator />
      <MenuItem value="delete" data-variant="destructive">
        <TrashIcon aria-hidden />
        Delete
      </MenuItem>
    </>
  );
}

function ActionDemos() {
  return (
    <>
      <Demo name="Button">
        <div className="flex flex-wrap justify-center gap-2">
          {variants.map((variant) => (
            <Button key={variant} variant={variant}>
              {variant}
            </Button>
          ))}
          <Button disabled>disabled</Button>
        </div>
      </Demo>
      <Demo name="Toggle">
        <Toggle aria-label="Star">
          <ToggleIcon>
            <StarIcon />
          </ToggleIcon>
        </Toggle>
        <ToggleGroup aria-label="Style" defaultValue={["bold"]}>
          <Toggle value="bold">Bold</Toggle>
          <Toggle value="italic">Italic</Toggle>
          <Toggle value="underline" disabled>
            Underline
          </Toggle>
        </ToggleGroup>
      </Demo>
      <Demo name="Toolbar">
        <Toolbar aria-label="Formatting">
          <ToolbarButton aria-label="Bold">
            <TextBIcon aria-hidden />
          </ToolbarButton>
          <ToolbarButton aria-label="Italic">
            <TextItalicIcon aria-hidden />
          </ToolbarButton>
          <ToolbarSeparator />
          <ToolbarButton aria-label="Insert link">
            <LinkIcon aria-hidden />
          </ToolbarButton>
        </Toolbar>
      </Demo>
      <Demo name="Menu">
        <Menu>
          <MenuTrigger>Actions</MenuTrigger>
          <MenuContent>
            <MenuItems />
          </MenuContent>
        </Menu>
        <Menu>
          <MenuContextTrigger className="min-h-16 w-full">Right click here</MenuContextTrigger>
          <MenuContent>
            <MenuItems />
          </MenuContent>
        </Menu>
      </Demo>
      <Demo name="Menubar">
        <Menubar>
          {["File", "Edit", "View"].map((label) => (
            <Menu key={label}>
              <MenuTrigger>{label}</MenuTrigger>
              <MenuContent>
                <MenuItems />
              </MenuContent>
            </Menu>
          ))}
        </Menubar>
      </Demo>
      <Demo name="Command">
        <Command className="max-w-sm">
          <CommandInput aria-label="Search commands" placeholder="Type a command or search…" />
          <CommandEmpty>No results found.</CommandEmpty>
          <CommandList>
            <CommandGroup>
              <CommandGroupLabel>Suggestions</CommandGroupLabel>
              <CommandItem value="calendar">Calendar</CommandItem>
              <CommandItem value="calculator" disabled>
                Calculator
              </CommandItem>
            </CommandGroup>
            <CommandSeparator />
            <CommandGroup>
              <CommandGroupLabel>Settings</CommandGroupLabel>
              <CommandItem value="profile" shortcut="mod+p">
                <CommandItemIcon>
                  <PencilIcon />
                </CommandItemIcon>
                Profile
                <CommandShortcut />
              </CommandItem>
            </CommandGroup>
          </CommandList>
        </Command>
      </Demo>
      <Demo name="Toast">
        <ToastDemo />
      </Demo>
    </>
  );
}

export { ActionDemos };
