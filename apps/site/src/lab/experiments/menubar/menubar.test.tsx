import { cleanup, render, screen } from "@testing-library/react";
import { createAgent } from "@ui-sdk/react/agent";
import { afterEach, describe, expect, it } from "vite-plus/test";
import { menubar } from "@/lab/experiments/menubar";
import { MenubarBench } from "@/lab/experiments/menubar/menubar.bench";
import type { Settings } from "@/lab/types";

let approve = false;
const asked: (string | undefined)[] = [];
const agent = createAgent({
  allow: (step) => {
    asked.push(step.confirm);
    return step.confirm === undefined || step.confirm === "" || approve;
  },
});

const act = async (...steps: { ref: string; action: string; args?: unknown[] }[]) =>
  await agent.act({ steps });
const open = (menu: string, value = true) => ({ ref: menu, action: "setOpen", args: [value] });
const press = (menu: string, item: string) => ({ ref: menu, action: "press", args: [item] });

const bench = (settings: Settings = {}, source: string[] = []) =>
  render(
    <MenubarBench
      settings={settings}
      confirm={settings.confirm ? menubar.confirm : undefined}
      onChange={(details) => {
        source.push(details.source);
        if (!settings.cancel) {
          return true;
        }
        details.cancel();
        return false;
      }}
    />,
  );

const read = (name: string) => screen.getByRole<HTMLInputElement>("textbox", { name }).value;
const menus = () =>
  agent
    .snapshot()
    .filter((item) => item.component === "menu")
    .map((item) => `${item.label}:${item.open === true ? "open" : "closed"}`);

describe("Menubar, as an agent sees it", () => {
  afterEach(() => {
    cleanup();
    approve = false;
    asked.length = 0;
  });

  it("is one menu per trigger, closed, and a menubar that can only close", () => {
    bench();
    expect(menus()).toStrictEqual(["File:closed", "Edit:closed", "View:closed"]);
    const entry = agent.snapshot().find((item) => item.component === "menu");
    expect(entry?.actions).toStrictEqual(["setOpen", "press"]);
    const bar = agent.snapshot().find((item) => item.component === "menubar");
    expect(bar).toStrictEqual(
      expect.objectContaining({ label: "Application", actions: ["close"] }),
    );
  });

  it("opens a menu and lists its items, as the agent", async () => {
    const source: string[] = [];
    bench({}, source);
    const result = await act(open("File"));
    expect(result.open?.[0]).toStrictEqual(
      expect.objectContaining({
        label: "File",
        buttons: ["New document", "Open recent", "Delete document"],
      }),
    );
    expect(source).toStrictEqual(["agent"]);
  });

  it("closes the open menu when another opens", async () => {
    bench();
    await act(open("File"));
    const result = await act(open("Edit"));
    expect(menus()).toStrictEqual(["File:closed", "Edit:open", "View:closed"]);
    expect(result.steps[0]?.changes).toStrictEqual([
      expect.objectContaining({ label: "File", value: false }),
      expect.objectContaining({ label: "Edit", value: true }),
    ]);
  });

  it("presses an item, which opens its menu, runs it and closes it", async () => {
    bench();
    const result = await act(press("File", "New document"));
    expect(result).toStrictEqual(expect.objectContaining({ ok: true }));
    expect(result.steps[0]?.result).toContain("after opening");
    expect(read("Last action")).toBe("New document");
    expect(menus()).toStrictEqual(["File:closed", "Edit:closed", "View:closed"]);
  });

  it("opens a submenu as a menu of its own, and presses an item in it", async () => {
    bench();
    await act(press("File", "Open recent"));
    expect(menus()).toStrictEqual(["File:open", "Open recent:open", "Edit:closed", "View:closed"]);
    const result = await act(press("Open recent", "Q3 roadmap"));
    expect(result).toStrictEqual(expect.objectContaining({ ok: true }));
    expect(read("Last action")).toBe("Open Q3 roadmap");
    expect(menus()).toStrictEqual(["File:closed", "Edit:closed", "View:closed"]);
  });

  it("refuses a disabled item", async () => {
    bench();
    const result = await act(press("Edit", "Redo"));
    expect(result.error?.message).toContain('"Redo"');
    expect(result.error?.message).toContain("is disabled now");
    expect(read("Last action")).toBe("Nothing yet");
  });

  it("toggles a checkbox and picks a radio item, with the menu left open and no state in its buttons", async () => {
    bench();
    await act(press("View", "Show ruler"));
    expect(read("Ruler")).toBe("Hidden");
    const radio = await act(press("View", "Dark"));
    expect(read("Appearance")).toBe("Dark");
    expect(menus()).toContain("View:open");
    expect(radio.open?.[0]?.buttons).toStrictEqual(["Show ruler", "Light", "Dark"]);
  });

  it("names the items or the menus when the agent asks for one that isn't there", async () => {
    bench();
    const item = await act(press("File", "Nope"));
    expect(item.error?.message).toContain("Buttons: New document, Open recent, Delete document.");
    const menu = await act(open("Nope"));
    expect(menu.error?.message).toContain("Its labels: Application, File, Open recent, Edit, View");
  });

  it("closes the open menu from the bar, and says so when nothing was open", async () => {
    bench();
    await act(open("File"));
    await act({ ref: "Application", action: "close" });
    expect(menus()).toStrictEqual(["File:closed", "Edit:closed", "View:closed"]);
    const again = await act({ ref: "Application", action: "close" });
    expect(again.ok).toBe(true);
    expect(again.steps[0]).toStrictEqual(expect.objectContaining({ result: false }));
  });

  it("has no setOpen on the bar itself", async () => {
    bench();
    const result = await act({ ref: "Application", action: "setOpen", args: [true] });
    expect(result.error?.message).toBe("menubar c4 takes no setOpen now. It takes: close.");
  });

  it.each<[string, Settings, string]>([
    ["a disabled bar", { disabled: true }, "File"],
    ["a disabled trigger", { editDisabled: true }, "Edit"],
  ])("can't open a menu with %s, and shows no items", async (_, settings, name) => {
    bench(settings);
    const opened = await act(open(name));
    expect(opened.error?.message).toContain("didn't take");
    const pressed = await act(press(name, "New document"));
    expect(pressed.error?.message).toContain("Buttons: none.");
    expect(menus()).toStrictEqual(["File:closed", "Edit:closed", "View:closed"]);
  });

  it("fails and stays closed when the app cancels the agent's opening", async () => {
    bench({ cancel: true });
    const result = await act(open("File"));
    expect(result.ok).toBe(false);
    expect(result.error?.message).toContain("didn't take");
    expect(menus()).toStrictEqual(["File:closed", "Edit:closed", "View:closed"]);
  });

  it("waits for a person before Delete document runs", async () => {
    bench({ confirm: true });
    const unasked = await act(press("File", "Delete document"));
    expect(asked).toContain(menubar.confirm);
    expect({ ok: unasked.ok, last: read("Last action") }).toStrictEqual({
      ok: false,
      last: "Nothing yet",
    });
    approve = true;
    const approved = await act(press("File", "Delete document"));
    expect(approved).toStrictEqual(expect.objectContaining({ ok: true }));
    expect(read("Last action")).toBe("Delete document");
  });
});
