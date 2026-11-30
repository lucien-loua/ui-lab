import { cleanup, render } from "@testing-library/react";
import { createAgent } from "@ui-sdk/react/agent";
import { afterEach, describe, expect, it } from "vite-plus/test";
import { tree } from "@/lab/experiments/tree";
import { TreeBench } from "@/lab/experiments/tree/tree.bench";
import type { Settings } from "@/lab/types";

let approve = false;
const asked: (string | undefined)[] = [];
const agent = createAgent({
  allow: (step) => {
    asked.push(step.confirm);
    return step.confirm === undefined || step.confirm === "" || approve;
  },
});

const ref = "Project files";
const act = async (...steps: { ref: string; action: string; args?: unknown[] }[]) =>
  await agent.act({ steps });
const select = (value: unknown) => ({ ref, action: "setValue", args: [value] });
const expand = (value: unknown) => ({ ref, action: "expand", args: [value] });

const bench = (settings: Settings = {}, source: string[] = []) =>
  render(
    <TreeBench
      settings={settings}
      confirm={settings.confirm ? tree.confirm : undefined}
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

const entry = () => agent.snapshot().find((item) => item.component === "tree");
const selected = () =>
  [...document.querySelectorAll("[role=treeitem][aria-selected=true]")].map(
    (row) => row.querySelector("span")?.textContent,
  );
const rows = () => entry()?.items?.map((item) => item.value);

describe("Tree, as an agent sees it", () => {
  afterEach(() => {
    cleanup();
    approve = false;
    asked.length = 0;
  });

  it("is listed once, with its open folders and only the rows that show", () => {
    bench();
    const entries = agent.snapshot().filter((item) => item.offPage !== true);
    expect(entries.map((item) => item.label)).toStrictEqual([ref, "Opened file"]);
    expect(entry()?.actions).toStrictEqual([
      "setExpanded",
      "expand",
      "collapse",
      "expandAll",
      "collapseAll",
      "setValue",
      "setChecked",
    ]);
    expect(entry()).toStrictEqual(
      expect.objectContaining({ value: "app/page.tsx", expanded: ["app"] }),
    );
    expect(rows()).toStrictEqual([
      "app",
      "app/layout.tsx",
      "app/page.tsx",
      "app/settings",
      "components",
      "package.json",
      ".env",
    ]);
  });

  it("selects a file by its label or by its value, as the agent", async () => {
    const source: string[] = [];
    bench({}, source);
    await act(select("layout.tsx"));
    expect(entry()?.value).toBe("app/layout.tsx");
    await act(select("package.json"));
    expect(selected()).toStrictEqual(["package.json"]);
    expect(source).toStrictEqual(["agent", "agent"]);
  });

  it("fails for a file that isn't listed, and for a disabled one", async () => {
    bench();
    const unknown = await act(select("Nope"));
    expect(unknown.error?.message).toContain('No item "Nope" in Project files');
    const disabled = await act(select(".env"));
    expect(disabled.error?.message).toContain('".env" in Project files (c1) is disabled now.');
    expect(selected()).toStrictEqual(["page.tsx"]);
  });

  it("can't reach a file in a closed folder until the folder is expanded", async () => {
    bench();
    const closed = await act(select("button.tsx"));
    expect(closed.ok).toBe(false);
    expect(closed.error?.message).toContain("Its items: app, layout.tsx, page.tsx, settings");
    await act(expand("components"));
    const opened = await act(select("button.tsx"));
    expect(opened).toStrictEqual(expect.objectContaining({ ok: true }));
    expect(entry()?.value).toBe("components/button.tsx");
  });

  it("asks for a value when a label names two files", async () => {
    bench();
    await act(expand("settings"));
    const result = await act(select("page.tsx"));
    expect(result.error?.message).toContain('"page.tsx" names 2 items');
    expect(result.error?.message).toContain("app/page.tsx, app/settings/page.tsx. Use a value.");
    const byValue = await act(select("app/settings/page.tsx"));
    expect(byValue).toStrictEqual(expect.objectContaining({ ok: true }));
  });

  it("empties a single tree with null", async () => {
    bench();
    const result = await act(select(null));
    expect(result).toStrictEqual(expect.objectContaining({ ok: true }));
    expect(entry()?.value).toBeNull();
  });

  it("expands and collapses folders, one or all", async () => {
    bench();
    await act(expand("components"));
    expect(entry()?.expanded).toStrictEqual(["app", "components"]);
    await act({ ref, action: "collapse", args: ["app"] });
    expect(entry()?.expanded).toStrictEqual(["components"]);
    await act({ ref, action: "expandAll" });
    expect(entry()?.expanded).toStrictEqual(expect.arrayContaining(["app", "app/settings"]));
    await act({ ref, action: "collapseAll" });
    expect(entry()?.expanded).toStrictEqual([]);
  });

  it("refuses to expand a file, reads text as a list of one, and keeps an unknown name", async () => {
    bench();
    const file = await act(expand("package.json"));
    expect(file.ok).toBe(false);
    expect(entry()?.expanded).toStrictEqual(["app"]);
    await act({ ref, action: "setExpanded", args: ["components"] });
    expect(entry()?.expanded).toStrictEqual(["components"]);
    await act({ ref, action: "setExpanded", args: [["Nope"]] });
    expect(entry()?.expanded).toStrictEqual(["Nope"]);
  });

  it("selects a list of files when multiple, and a single label as a list", async () => {
    bench({ multiple: true });
    await act(select(["layout.tsx", "package.json"]));
    expect(selected()).toStrictEqual(["layout.tsx", "package.json"]);
    await act(select("package.json"));
    expect(entry()?.value).toStrictEqual(["package.json"]);
    const unknown = await act(select(["package.json", "Nope"]));
    expect(unknown.ok).toBe(false);
  });

  it("checks values and labels, and refuses a disabled one, but takes an unknown", async () => {
    bench({ checkable: true });
    await act({ ref, action: "setChecked", args: [["app/layout.tsx"]] });
    expect(entry()?.checked).toStrictEqual(["app/layout.tsx"]);
    await act({ ref, action: "setChecked", args: [["layout.tsx", "Nope"]] });
    expect(entry()?.checked).toStrictEqual(["app/layout.tsx", "Nope"]);
    const disabled = await act({ ref, action: "setChecked", args: [[".env"]] });
    expect(disabled.error?.message).toContain("is disabled now");
  });

  it("checks one file when given its text", async () => {
    bench({ checkable: true });
    await act({ ref, action: "setChecked", args: ["app/layout.tsx"] });
    expect(entry()?.checked).toStrictEqual(["app/layout.tsx"]);
  });

  it.each([true, 3])("checks nothing when given %j", async (value) => {
    const source: string[] = [];
    bench({ checkable: true }, source);
    const result = await act({ ref, action: "setChecked", args: [value] });
    expect(result.error?.message).toContain("takes a list");
    expect(entry()?.checked).toStrictEqual([]);
    expect(source).toStrictEqual([]);
  });

  it("can't open a file: there is no press, and Opened file stays as it was", async () => {
    bench();
    const result = await act({ ref, action: "press", args: ["package.json"] });
    expect(result.error?.message).toBe("tree c1 has nothing to press now.");
    expect(agent.snapshot().find((item) => item.label === "Opened file")?.value).toBe("Nothing");
  });

  it("still selects with manual activation", async () => {
    bench({ manual: true });
    const result = await act(select("layout.tsx"));
    expect(result).toStrictEqual(expect.objectContaining({ ok: true }));
    expect(selected()).toStrictEqual(["layout.tsx"]);
  });

  it("offers no action while it is disabled", async () => {
    bench({ disabled: true });
    expect(entry()?.actions).toStrictEqual([]);
    const result = await act(select("layout.tsx"));
    expect(result.error?.message).toContain("takes no setValue now");
    expect(selected()).toStrictEqual(["page.tsx"]);
  });

  it("fails a canceled selection, and a canceled expand", async () => {
    bench({ cancel: true });
    const selection = await act(select("layout.tsx"));
    expect(selection.error?.message).toContain("didn't take");
    const opened = await act(expand("components"));
    expect(opened.ok).toBe(false);
    expect(entry()?.expanded).toStrictEqual(["app"]);
  });

  it("waits for a person before the selection changes", async () => {
    bench({ confirm: true });
    const unasked = await act(select("layout.tsx"));
    expect(asked).toContain(tree.confirm);
    expect({ ok: unasked.ok, value: entry()?.value }).toStrictEqual({
      ok: false,
      value: "app/page.tsx",
    });
    approve = true;
    const approved = await act(select("layout.tsx"));
    expect(approved).toStrictEqual(expect.objectContaining({ ok: true }));
    expect(entry()?.value).toBe("app/layout.tsx");
  });
});
