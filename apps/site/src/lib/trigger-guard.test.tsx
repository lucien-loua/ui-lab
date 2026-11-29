import { act, render } from "@testing-library/react";
import { createAgent } from "@ui-sdk/react/agent";
import { createDialogController } from "@ui-sdk/react/dialog";
import { describe, expect, test, vi } from "vite-plus/test";
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Collapsible, CollapsiblePanel, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Dialog, DialogContent, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Drawer, DrawerContent, DrawerTitle, DrawerTrigger } from "@/components/ui/drawer";
import {
  Menu,
  MenuContent,
  MenuContextTrigger,
  MenuItem,
  MenuSub,
  MenuSubContent,
  MenuSubTrigger,
  MenuTrigger,
} from "@/components/ui/menu";
import { Toggle, ToggleGroup } from "@/components/ui/toggle";

const agent = createAgent();

async function step(ref: string, action: string, ...args: unknown[]) {
  let ok = false;
  await act(async () => {
    ok = (await agent.act({ steps: [{ ref, action, args }] })).ok;
  });
  return ok;
}

const popups = [
  ["Dialog", Dialog, DialogTrigger, DialogContent, DialogTitle],
  ["Drawer", Drawer, DrawerTrigger, DrawerContent, DrawerTitle],
  ["AlertDialog", AlertDialog, AlertDialogTrigger, AlertDialogContent, AlertDialogTitle],
  ["Collapsible", Collapsible, CollapsibleTrigger, CollapsiblePanel, "h3"],
] as const;

describe("a disabled trigger, for an agent", () => {
  test.each(popups)("keeps %s closed", async (_, Root, Trigger, Content, Title) => {
    const opened = vi.fn();
    const Panel = Content as React.FC<React.PropsWithChildren>;
    const Heading = Title as React.FC<React.PropsWithChildren>;
    render(
      <Root onOpenChange={opened}>
        <Trigger disabled>Settings</Trigger>
        <Panel>
          <Heading>Settings panel</Heading>
        </Panel>
      </Root>,
    );
    expect(await step("Settings", "setOpen", true)).toBe(false);
    expect(opened).not.toHaveBeenCalled();
  });

  test.each(popups)("lets an enabled %s open", async (_, Root, Trigger, Content, Title) => {
    const Panel = Content as React.FC<React.PropsWithChildren>;
    const Heading = Title as React.FC<React.PropsWithChildren>;
    render(
      <Root>
        <Trigger>Options</Trigger>
        <Panel>
          <Heading>Options panel</Heading>
        </Panel>
      </Root>,
    );
    expect(await step("Options", "setOpen", true)).toBe(true);
  });

  test("keeps a menu's items from running", async () => {
    const remove = vi.fn();
    render(
      <Menu>
        <MenuTrigger disabled>Actions</MenuTrigger>
        <MenuContent>
          <MenuItem onClick={remove}>Delete all</MenuItem>
        </MenuContent>
      </Menu>,
    );
    expect(await step("Actions", "setOpen", true)).toBe(false);
    await step("Delete all", "press");
    expect(remove).not.toHaveBeenCalled();
  });

  test("keeps a disabled context area's menu closed", async () => {
    render(
      <Menu>
        <MenuContextTrigger disabled>Files</MenuContextTrigger>
        <MenuContent>
          <MenuItem>Wipe</MenuItem>
        </MenuContent>
      </Menu>,
    );
    const menu = agent.snapshot().find((entry) => entry.component === "menu" && !entry.offPage);
    expect(await step(menu?.ref ?? "", "setOpen", true)).toBe(false);
  });

  test("keeps a disabled submenu closed", async () => {
    const purge = vi.fn();
    render(
      <Menu>
        <MenuTrigger>File</MenuTrigger>
        <MenuContent>
          <MenuSub>
            <MenuSubTrigger disabled>More</MenuSubTrigger>
            <MenuSubContent>
              <MenuItem onClick={purge}>Purge</MenuItem>
            </MenuSubContent>
          </MenuSub>
        </MenuContent>
      </Menu>,
    );
    expect(await step("File", "setOpen", true)).toBe(true);
    expect(await step("More", "setOpen", true)).toBe(false);
    await step("Purge", "press");
    expect(purge).not.toHaveBeenCalled();
  });

  test("hands an app's callback ref the trigger once", () => {
    const ref = vi.fn();
    const group = vi.fn();
    const ui = () => (
      <>
        <Dialog>
          <DialogTrigger ref={ref}>Profile</DialogTrigger>
        </Dialog>
        <ToggleGroup ref={group} aria-label="View">
          <Toggle value="list">List</Toggle>
        </ToggleGroup>
      </>
    );
    const view = render(ui());
    view.rerender(ui());
    view.rerender(ui());
    expect([ref.mock.calls.length, group.mock.calls.length]).toEqual([1, 1]);
    view.unmount();
    expect(ref).toHaveBeenLastCalledWith(null);
  });

  test("follows a trigger whose element changes", async () => {
    const ui = (off: boolean) => (
      <Dialog>
        <DialogTrigger disabled={off} render={off ? <button key="off" /> : <button key="on" />}>
          Billing
        </DialogTrigger>
        <DialogContent>
          <DialogTitle>Billing</DialogTitle>
        </DialogContent>
      </Dialog>
    );
    const view = render(ui(true));
    view.rerender(ui(false));
    expect(await step("Billing", "setOpen", true)).toBe(true);
  });

  test("doesn't count a trigger that belongs to another dialog", async () => {
    const other = createDialogController();
    render(
      <>
        <Dialog>
          <DialogTrigger>Profile</DialogTrigger>
          <DialogContent>
            <DialogTitle>Profile</DialogTitle>
            <DialogTrigger controller={other}>Danger</DialogTrigger>
          </DialogContent>
        </Dialog>
        <Dialog controller={other}>
          <DialogContent>
            <DialogTitle>Danger</DialogTitle>
          </DialogContent>
        </Dialog>
      </>,
    );
    expect(await step("Profile", "setOpen", true)).toBe(true);
  });
});
