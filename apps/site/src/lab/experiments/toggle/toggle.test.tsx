import { fireEvent, render, screen } from "@testing-library/react";
import { createAgent } from "@ui-sdk/react/agent";
import { createToggleGroupController } from "@ui-sdk/react/toggle";
import { act as flush } from "react";
import { describe, expect, test } from "vite-plus/test";
import { toggle } from "@/lab/experiments/toggle";
import { ToggleBench } from "@/lab/experiments/toggle/toggle.bench";
import { Toggle, ToggleGroup } from "@/components/ui/toggle";
import type { Settings } from "@/lab/types";

let approve = false;
const agent = createAgent({ allow: (step) => !step.confirm || approve });

const act = (ref: string, action: string, value: unknown) =>
  agent.act({ steps: [{ ref, action, args: [value] }] });
const format = (value: unknown) => act("Formatting", "setValue", value);

function bench(settings: Settings = {}, sources: string[] = []) {
  return render(
    <ToggleBench
      settings={settings}
      confirm={settings.confirm ? "Changes the formatting" : undefined}
      onChange={(details) => {
        sources.push(details.source);
        if (!settings.cancel) return true;
        details.cancel();
        return false;
      }}
    />,
  );
}

const pressed = () =>
  screen
    .getAllByRole("button", { pressed: true })
    .map((item) => item.getAttribute("aria-label") ?? item.textContent);

describe("Toggle, as an agent sees it", () => {
  test("lists each toggle, and each group as one more", () => {
    bench();
    const entries = agent.snapshot().filter((entry) => !entry.offPage);
    expect(entries.map((entry) => [entry.label, entry.actions.join()])).toEqual([
      ["Bold", "setPressed"],
      ["Italic", "setPressed"],
      ["Underline", "setPressed"],
      ["Formatting", "setValue,toggle"],
      ["Align start", "setPressed"],
      ["Align center", "setPressed"],
      ["Align end", "setPressed"],
      ["Alignment", "setValue,toggle"],
      ["Pin", "setPressed"],
    ]);
  });

  test("sets a group's pressed toggles, as the agent", async () => {
    const sources: string[] = [];
    bench({}, sources);
    expect((await format(["bold", "italic"])).ok).toBe(true);
    expect(pressed()).toEqual(["Bold", "Italic", "Align start"]);
    expect(sources).toEqual(["agent"]);
  });

  test("moves the single choice", async () => {
    bench();
    expect((await act("Align center", "setPressed", true)).ok).toBe(true);
    expect(pressed()).toEqual(["Underline", "Align center"]);
  });

  test("takes only true or false on a single toggle", async () => {
    bench();
    expect((await act("Pin", "setPressed", "false")).error?.message).toContain("true or false");
    expect((await act("Pin", "setPressed", true)).ok).toBe(true);
    expect(pressed()).toContain("Pin");
  });

  test.each([
    ["an unknown value", ["strike"]],
    ["a repeated value", ["bold", "bold"]],
  ])("refuses %s", async (_, value) => {
    const sources: string[] = [];
    bench({}, sources);
    expect((await format(value)).ok).toBe(false);
    expect(pressed()).toEqual(["Underline", "Align start"]);
    expect(sources).toEqual([]);
  });

  test.each(["strike", 1])("presses nothing for toggle(%s)", async (value) => {
    const sources: string[] = [];
    bench({}, sources);
    await act("Formatting", "toggle", value);
    await act("Alignment", "toggle", value);
    expect(pressed()).toEqual(["Underline", "Align start"]);
    expect(sources).toEqual([]);
  });

  test.fails("fails the step of a refused toggle (ui-sdk reports success)", async () => {
    bench();
    expect((await act("Formatting", "toggle", "strike")).ok).toBe(false);
  });

  test("keeps one alignment pressed", async () => {
    bench();
    expect((await act("Alignment", "setValue", [])).ok).toBe(false);
    expect(pressed()).toContain("Align start");
  });

  test("keeps a disabled toggle pressed", async () => {
    bench({ disabled: true });
    expect((await format([])).ok).toBe(false);
    expect((await format(["bold"])).ok).toBe(false);
    expect((await format(["underline", "bold"])).ok).toBe(true);
    expect(pressed()).toEqual(["Bold", "Underline", "Align start"]);
  });

  test("shows Underline pressed once disabled, even if it was released", async () => {
    const view = bench();
    await format([]);
    view.rerender(<ToggleBench settings={{ disabled: true }} onChange={() => true} />);
    expect((await format([])).ok).toBe(false);
    expect(pressed()).toEqual(["Underline", "Align start"]);
  });

  test("lets another choice release a disabled one, as a person can", async () => {
    render(
      <ToggleGroup aria-label="View" defaultValue={["grid"]}>
        <Toggle value="list">List</Toggle>
        <Toggle value="grid" disabled>
          Grid
        </Toggle>
      </ToggleGroup>,
    );
    expect((await act("View", "setValue", ["list"])).ok).toBe(true);
    expect(pressed()).toEqual(["List"]);
  });

  test("leaves the app's own controller free", () => {
    const controller = createToggleGroupController();
    render(
      <ToggleGroup
        aria-label="View"
        controller={controller}
        defaultValue={["list"]}
        deselectable={false}
      >
        <Toggle value="list">List</Toggle>
      </ToggleGroup>,
    );
    flush(() => void controller.setValue([]));
    expect(screen.queryAllByRole("button", { pressed: true })).toEqual([]);
  });

  test.fails("runs a toggle's own onPressedChange for a group's setValue (ui-sdk)", async () => {
    render(
      <ToggleGroup multiple aria-label="View">
        <Toggle value="grid" onPressedChange={(_, details) => details.cancel()}>
          Grid
        </Toggle>
      </ToggleGroup>,
    );
    await act("View", "setValue", ["grid"]);
    expect(screen.queryAllByRole("button", { pressed: true })).toEqual([]);
  });

  test("takes no action while the groups are disabled", async () => {
    bench({ groupDisabled: true });
    expect((await format(["bold"])).error?.message).toContain("It takes: nothing.");
    expect((await act("Pin", "setPressed", true)).error?.message).toContain("It takes: nothing.");
  });

  test("keeps its value when the app cancels", async () => {
    bench({ cancel: true });
    expect((await format(["bold"])).ok).toBe(false);
    expect(pressed()).toEqual(["Underline", "Align start"]);
  });

  test("waits for a person on the marked group and its toggles", async () => {
    bench({ confirm: true });
    approve = false;
    expect((await format(["bold"])).ok).toBe(false);
    expect((await act("Bold", "setPressed", true)).ok).toBe(false);
    approve = true;
    expect((await act("Bold", "setPressed", true)).ok).toBe(true);
  });

  test("a person presses and releases, but keeps one alignment", () => {
    bench();
    fireEvent.click(screen.getByRole("button", { name: "Underline" }));
    fireEvent.click(screen.getByRole("button", { name: "Align start" }));
    expect(pressed()).toEqual(["Align start"]);
  });

  test.each(toggle.examples.filter((example) => "steps" in example))(
    "the $label example runs on its own",
    async (example) => {
      bench(example.settings);
      if (!("steps" in example)) return;
      const result = await agent.act({ steps: example.steps });
      expect(result.ok, result.error?.message).toBe(
        ["Format the text", "Center it", "Pin it"].includes(example.label),
      );
    },
  );
});

describe("generated code", () => {
  test("follows the settings", () => {
    expect(toggle.code({})).not.toContain("disabled");
    const code = toggle.code({
      disabled: true,
      groupDisabled: true,
      confirm: true,
      cancel: true,
      rtl: true,
    });
    for (const text of ["disabled", 'dir="rtl"', "data-agent-confirm", "details.cancel()"])
      expect(code).toContain(text);
  });
});
