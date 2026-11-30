import { act, render } from "@testing-library/react";
import { createAgent } from "@ui-sdk/react/agent";
import { createDialogController } from "@ui-sdk/react/dialog";
import { describe, expect, it, vi } from "vite-plus/test";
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

const step = async (ref: string, action: string, ...args: unknown[]) => {
  let ok = false;
  await act(async () => {
    const result = await agent.act({ steps: [{ ref, action, args }] });
    ({ ok } = result);
  });
  return ok;
};

const popups = [
  ["Dialog", Dialog, DialogTrigger, DialogContent, DialogTitle],
  ["Drawer", Drawer, DrawerTrigger, DrawerContent, DrawerTitle],
  ["AlertDialog", AlertDialog, AlertDialogTrigger, AlertDialogContent, AlertDialogTitle],
  ["Collapsible", Collapsible, CollapsibleTrigger, CollapsiblePanel, "h3"],
] as const;

const billing = (off: boolean) => (
  <Dialog>
    <DialogTrigger
      disabled={off}
      render={
        off ? (
          <button key="off" type="button" aria-label="Billing" />
        ) : (
          <button key="on" type="button" aria-label="Billing" />
        )
      }
    >
      Billing
    </DialogTrigger>
    <DialogContent>
      <DialogTitle>Billing</DialogTitle>
    </DialogContent>
  </Dialog>
);

describe("a disabled trigger, for an agent", () => {
  it.each(popups)("keeps %s closed", async (_, Root, Trigger, Content, Title) => {
    const opened = vi.fn<() => void>();
    const Panel = Content as React.FC<React.PropsWithChildren>;
    const Heading: React.ElementType = Title;
    render(
      <Root onOpenChange={opened}>
        <Trigger disabled>Settings</Trigger>
        <Panel>
          <Heading>Settings panel</Heading>
        </Panel>
      </Root>,
    );
    await expect(step("Settings", "setOpen", true)).resolves.toBe(false);
    expect(opened).not.toHaveBeenCalled();
  });

  it.each(popups)("lets an enabled %s open", async (_, Root, Trigger, Content, Title) => {
    const Panel = Content as React.FC<React.PropsWithChildren>;
    const Heading: React.ElementType = Title;
    render(
      <Root>
        <Trigger>Options</Trigger>
        <Panel>
          <Heading>Options panel</Heading>
        </Panel>
      </Root>,
    );
    await expect(step("Options", "setOpen", true)).resolves.toBe(true);
  });

  it("keeps a menu's items from running", async () => {
    const remove = vi.fn<() => void>();
    render(
      <Menu>
        <MenuTrigger disabled>Actions</MenuTrigger>
        <MenuContent>
          <MenuItem onClick={remove}>Delete all</MenuItem>
        </MenuContent>
      </Menu>,
    );
    await expect(step("Actions", "setOpen", true)).resolves.toBe(false);
    await step("Delete all", "press");
    expect(remove).not.toHaveBeenCalled();
  });

  it("keeps a disabled context area's menu closed", async () => {
    render(
      <Menu>
        <MenuContextTrigger disabled>Files</MenuContextTrigger>
        <MenuContent>
          <MenuItem>Wipe</MenuItem>
        </MenuContent>
      </Menu>,
    );
    const menu = agent
      .snapshot()
      .find((entry) => entry.component === "menu" && entry.offPage !== true);
    await expect(step(menu?.ref ?? "", "setOpen", true)).resolves.toBe(false);
  });

  it("keeps a disabled submenu closed", async () => {
    const purge = vi.fn<() => void>();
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
    await expect(step("File", "setOpen", true)).resolves.toBe(true);
    await expect(step("More", "setOpen", true)).resolves.toBe(false);
    await step("Purge", "press");
    expect(purge).not.toHaveBeenCalled();
  });

  it("hands an app's callback ref the trigger once", () => {
    const ref = vi.fn<(node: unknown) => void>();
    const group = vi.fn<(node: unknown) => void>();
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
    expect([ref.mock.calls.length, group.mock.calls.length]).toStrictEqual([1, 1]);
    view.unmount();
    expect(ref).toHaveBeenLastCalledWith(null);
  });

  it("follows a trigger whose element changes", async () => {
    const view = render(billing(true));
    view.rerender(billing(false));
    await expect(step("Billing", "setOpen", true)).resolves.toBe(true);
  });

  it("doesn't count a trigger that belongs to another dialog", async () => {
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
    await expect(step("Profile", "setOpen", true)).resolves.toBe(true);
  });
});
