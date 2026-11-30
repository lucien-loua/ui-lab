import { act as flush, fireEvent, render, screen } from "@testing-library/react";
import { createLocalStorage, createPreference } from "@ui-sdk/core";
import { createAgent } from "@ui-sdk/react/agent";
import { createHistory } from "@ui-sdk/react/history";
import { usePreference } from "@ui-sdk/react/preferences";
import { afterEach, describe, expect, it, vi } from "vite-plus/test";
import { Preferences } from "@/components/ui/preferences";
import { SegmentedControl, SegmentedControlItem } from "@/components/ui/segmented-control";
import { preferences } from "@/lab/experiments/preferences";
import { PreferencesBench } from "@/lab/experiments/preferences/preferences.bench";
import { wait } from "@/lab/lib/wait";
import type { Settings } from "@/lab/types";

let approve = false;
const agent = createAgent({
  allow: (step) => step.confirm === undefined || step.confirm === "" || approve,
});

const set = async (value: unknown, ref = "View") =>
  await agent.act({ steps: [{ ref, action: "setValue", args: [value] }] });

const listed = () => agent.snapshot().filter((entry) => entry.offPage !== true);

const bench = (settings: Settings = {}, sources: string[] = []) =>
  render(
    <PreferencesBench
      settings={settings}
      confirm={settings.confirm ? "Changes the view" : undefined}
      onChange={(details) => {
        sources.push(details.source);
        if (!settings.cancel) {
          return true;
        }
        details.cancel();
        return false;
      }}
    />,
  );

const wrappers = () => [
  ...document.querySelectorAll<HTMLElement>('[data-slot="preferences"]').values(),
];

const createView = ({ storage, pass = true }: { storage?: string; pass?: boolean } = {}) => {
  const changes: [string, string, string][] = [];
  const view = createPreference({
    values: ["list", "grid"],
    defaultValue: "list",
    attribute: "data-view",
    storage: storage === undefined ? undefined : createLocalStorage(storage),
    onValueChange: (value, details) => {
      changes.push([value, details.reason, details.source]);
    },
  });
  const Control = ({ label }: { label: string }) => {
    const { value: current } = usePreference(view);
    return (
      <SegmentedControl
        aria-label={label}
        value={current}
        onValueChange={(next, details) => {
          const value = view.values.find((candidate) => candidate === next);
          if (value === undefined || !view.set(value, pass ? details : undefined)) {
            details.cancel();
          }
        }}
      >
        <SegmentedControlItem value="list">List</SegmentedControlItem>
        <SegmentedControlItem value="grid">Grid</SegmentedControlItem>
      </SegmentedControl>
    );
  };
  return { view, changes, Control };
};

const blockWriting = () => {
  vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
    throw new Error("QuotaExceededError");
  });
};

const cleanUp = () => {
  vi.restoreAllMocks();
  localStorage.clear();
  delete document.documentElement.dataset.view;
  delete document.documentElement.dataset.density;
};

describe("Preferences, as an agent sees it", () => {
  afterEach(cleanUp);

  it("isn't listed: the controls are", () => {
    bench();
    expect(listed().map((entry) => [entry.component, entry.label])).toStrictEqual([
      ["segmented-control", "View"],
      ["segmented-control", "Density"],
      ["input", "Applied"],
    ]);
  });

  it("takes no name and no action", async () => {
    const { view } = createView();
    render(<Preferences preferences={[view]} aria-label="Files" />);
    expect(listed()).toStrictEqual([]);
    const refused = await set("grid", "Files");
    expect(refused.error?.message).toContain('No component "Files"');
  });

  it.each(["grid", "Grid"])("applies %s, as the agent", async (value) => {
    const sources: string[] = [];
    bench({}, sources);
    await expect(set(value)).resolves.toStrictEqual(expect.objectContaining({ ok: true }));
    expect(wrappers().map((element) => element.dataset.view)).toStrictEqual(["grid"]);
    expect(sources).toStrictEqual(["agent"]);
  });

  it.each([true, false])(
    "tells the preference it is the agent, details passed: %s",
    async (pass) => {
      const { view, changes, Control } = createView({ pass });
      render(<Control label="View" />);
      await set("grid");
      expect(view.get().value).toBe("grid");
      expect(changes).toStrictEqual([["grid", "imperative", "agent"]]);
    },
  );

  it.each([
    [true, "item-press"],
    [false, "imperative"],
  ])("gives a person's press its reason, details passed: %s", (pass, reason) => {
    const { changes, Control } = createView({ pass });
    render(<Control label="View" />);
    fireEvent.click(screen.getByRole("radio", { name: "Grid" }));
    expect(changes.map((change) => change[1])).toStrictEqual([reason]);
  });

  it("refuses an unknown choice with the choices", async () => {
    bench();
    const refused = await set("Board");
    expect(refused.error?.message).toContain("Its items: List, Grid.");
  });

  it("keeps its choice when the preference cancels", async () => {
    bench({ cancel: true });
    await expect(set("grid")).resolves.toStrictEqual(expect.objectContaining({ ok: false }));
    expect(wrappers().map((element) => element.dataset.view)).toStrictEqual(["list"]);
    expect(screen.getByLabelText("Applied")).toHaveProperty("value", "list, regular");
  });

  it("waits for a person on a marked control", async () => {
    bench({ confirm: true });
    approve = false;
    await expect(set("grid")).resolves.toStrictEqual(expect.objectContaining({ ok: false }));
    approve = true;
    await expect(set("grid")).resolves.toStrictEqual(expect.objectContaining({ ok: true }));
  });

  it("lets a history undo the agent, saved value included", async () => {
    const { view, Control } = createView({ storage: "undo" });
    render(
      <>
        <Control label="View" />
        <Control label="Second" />
      </>,
    );
    const history = createHistory(agent);
    await set("grid");
    await flush(async () => {
      await wait(20);
    });
    expect(history.entries().map((entry) => [entry.label, entry.source])).toStrictEqual([
      ["View", "agent"],
    ]);
    expect(localStorage.getItem("undo")).toBe("grid");
    const left = await history.undoSource("agent");
    expect(left).toStrictEqual([]);
    expect([view.get().value, localStorage.getItem("undo")]).toStrictEqual(["list", "list"]);
    history.destroy();
  });

  it.each(preferences.examples.filter((example) => "steps" in example))(
    "the $label example runs on its own",
    async (example) => {
      bench(example.settings);
      if (!("steps" in example)) {
        return;
      }
      const result = await agent.act({ steps: example.steps });
      expect(result).toStrictEqual(
        expect.objectContaining({ ok: example.label !== "Unknown choice" }),
      );
    },
  );
});

describe("Preferences, on the page", () => {
  afterEach(cleanUp);

  it("shares a preference between two wrappers", async () => {
    bench({ shared: true });
    await set("grid");
    await set("compact", "Density");
    expect(wrappers().map(({ dataset }) => [dataset.view, dataset.density])).toStrictEqual([
      ["grid", "compact"],
      ["grid", undefined],
    ]);
  });

  it("puts a global attribute on the page, and leaves it there", () => {
    const view = createPreference({
      values: ["list", "grid"],
      defaultValue: "list",
      attribute: "data-view",
      global: true,
    });
    const { unmount } = render(<Preferences preferences={[view]} />);
    flush(() => {
      view.set("grid");
    });
    expect(wrappers().map(({ dataset }) => dataset.view)).toStrictEqual([undefined]);
    unmount();
    expect(document.documentElement.dataset.view).toBe("grid");
  });

  it("clears the page when the bench leaves", async () => {
    const { unmount } = bench({ global: true });
    await set("grid");
    expect(document.documentElement.dataset.view).toBe("grid");
    unmount();
    expect(document.documentElement.dataset.view).toBeUndefined();
  });

  it("reads back what it saved", async () => {
    const first = bench({ save: true });
    await set("grid");
    first.unmount();
    bench({ save: true });
    expect(wrappers().map(({ dataset }) => dataset.view)).toStrictEqual(["grid"]);
  });

  it("reads a value it doesn't know as the default", () => {
    localStorage.setItem("junk", "board");
    expect(createView({ storage: "junk" }).view.get().value).toBe("list");
  });

  it("follows what is saved elsewhere, as the program", () => {
    localStorage.setItem("elsewhere", "grid");
    const { view, changes } = createView({ storage: "elsewhere" });
    const stop = view.subscribe(() => {});
    createLocalStorage("elsewhere").remove();
    expect(view.get().value).toBe("list");
    expect(changes).toStrictEqual([
      ["grid", "restore", "programmatic"],
      ["list", "storage-sync", "programmatic"],
    ]);
    stop();
  });

  it("applies a choice it can't save", async () => {
    blockWriting();
    bench({ save: true });
    await expect(set("grid")).resolves.toStrictEqual(expect.objectContaining({ ok: true }));
    expect(wrappers().map(({ dataset }) => dataset.view)).toStrictEqual(["grid"]);
  });
});

describe("generated code", () => {
  it("follows the settings", () => {
    expect(preferences.code({})).not.toContain("createLocalStorage");
    const code = preferences.code({
      save: true,
      global: true,
      shared: true,
      confirm: true,
      secret: true,
      cancel: true,
      rtl: true,
    });
    for (const text of [
      'createLocalStorage("files-view")',
      "global: true",
      'label="Trash"',
      "data-agent-confirm",
      "data-agent-secret",
      "details.cancel()",
      'dir="rtl"',
    ]) {
      expect(code).toContain(text);
    }
  });
});
