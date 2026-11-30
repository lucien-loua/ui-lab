import { fireEvent, render, screen } from "@testing-library/react";
import { createAgent } from "@ui-sdk/react/agent";
import { createToggleGroupController } from "@ui-sdk/react/toggle";
import { act as flush } from "react";
import { describe, expect, it } from "vite-plus/test";
import { toggle } from "@/lab/experiments/toggle";
import { ToggleBench } from "@/lab/experiments/toggle/toggle.bench";
import { Toggle, ToggleGroup } from "@/components/ui/toggle";
import type { Settings } from "@/lab/types";

let approve = false;
const agent = createAgent({
  allow: (step) => step.confirm === undefined || step.confirm === "" || approve,
});

const act = async (ref: string, action: string, value: unknown) =>
  await agent.act({ steps: [{ ref, action, args: [value] }] });
const format = async (value: unknown) => await act("Formatting", "setValue", value);

const bench = (settings: Settings = {}, sources: string[] = []) =>
  render(
    <ToggleBench
      settings={settings}
      confirm={settings.confirm ? "Changes the formatting" : undefined}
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

const pressed = () =>
  screen
    .getAllByRole("button", { pressed: true })
    .map((item) => item.getAttribute("aria-label") ?? item.textContent);

describe("Toggle, as an agent sees it", () => {
  it("lists each toggle, and each group as one more", () => {
    bench();
    const entries = agent.snapshot().filter((entry) => entry.offPage !== true);
    expect(entries.map((entry) => [entry.label, entry.actions.join(",")])).toStrictEqual([
      ["Formatting", "setValue,toggle"],
      ["Bold", "setPressed"],
      ["Italic", "setPressed"],
      ["Underline", "setPressed"],
      ["Alignment", "setValue,toggle"],
      ["Align start", "setPressed"],
      ["Align center", "setPressed"],
      ["Align end", "setPressed"],
      ["Pin", "setPressed"],
    ]);
  });

  it("sets a group's pressed toggles, as the agent", async () => {
    const sources: string[] = [];
    bench({}, sources);
    await expect(format(["bold", "italic"])).resolves.toStrictEqual(
      expect.objectContaining({ ok: true }),
    );
    expect(pressed()).toStrictEqual(["Bold", "Italic", "Align start"]);
    expect(sources).toStrictEqual(["agent"]);
  });

  it("moves the single choice", async () => {
    bench();
    await expect(act("Align center", "setPressed", true)).resolves.toStrictEqual(
      expect.objectContaining({ ok: true }),
    );
    expect(pressed()).toStrictEqual(["Underline", "Align center"]);
  });

  it("takes only true or false on a single toggle", async () => {
    bench();
    const refused = await act("Pin", "setPressed", "false");
    expect(refused.error?.message).toContain("true or false");
    await expect(act("Pin", "setPressed", true)).resolves.toStrictEqual(
      expect.objectContaining({ ok: true }),
    );
    expect(pressed()).toContain("Pin");
  });

  it("keeps a repeated value once", async () => {
    bench();
    await format(["bold", "bold"]);
    expect(pressed()).toStrictEqual(["Bold", "Align start"]);
  });

  it("refuses an unknown value", async () => {
    const sources: string[] = [];
    bench({}, sources);
    await expect(format(["strike"])).resolves.toStrictEqual(expect.objectContaining({ ok: false }));
    expect(pressed()).toStrictEqual(["Underline", "Align start"]);
    expect(sources).toStrictEqual([]);
  });

  it.each(["strike", 1])("presses nothing for toggle(%s)", async (value) => {
    const sources: string[] = [];
    bench({}, sources);
    await act("Formatting", "toggle", value);
    await act("Alignment", "toggle", value);
    expect(pressed()).toStrictEqual(["Underline", "Align start"]);
    expect(sources).toStrictEqual([]);
  });

  it("fails the step of a refused toggle", async () => {
    bench();
    await expect(act("Formatting", "toggle", "strike")).resolves.toStrictEqual(
      expect.objectContaining({ ok: false }),
    );
  });

  it("keeps one alignment pressed", async () => {
    bench();
    await expect(act("Alignment", "setValue", [])).resolves.toStrictEqual(
      expect.objectContaining({ ok: false }),
    );
    expect(pressed()).toContain("Align start");
  });

  it("keeps a disabled toggle pressed", async () => {
    bench({ disabled: true });
    await expect(format([])).resolves.toStrictEqual(expect.objectContaining({ ok: false }));
    await expect(format(["bold"])).resolves.toStrictEqual(expect.objectContaining({ ok: false }));
    await expect(format(["underline", "bold"])).resolves.toStrictEqual(
      expect.objectContaining({ ok: true }),
    );
    expect(pressed()).toStrictEqual(["Bold", "Underline", "Align start"]);
  });

  it("shows Underline pressed once disabled, even if it was released", async () => {
    const view = bench();
    await format([]);
    view.rerender(<ToggleBench settings={{ disabled: true }} onChange={() => true} />);
    await expect(format([])).resolves.toStrictEqual(expect.objectContaining({ ok: false }));
    expect(pressed()).toStrictEqual(["Underline", "Align start"]);
  });

  it("lets another choice release a disabled one, as a person can", async () => {
    render(
      <ToggleGroup aria-label="View" defaultValue={["grid"]}>
        <Toggle value="list">List</Toggle>
        <Toggle value="grid" disabled>
          Grid
        </Toggle>
      </ToggleGroup>,
    );
    await expect(act("View", "setValue", ["list"])).resolves.toStrictEqual(
      expect.objectContaining({ ok: true }),
    );
    expect(pressed()).toStrictEqual(["List"]);
  });

  it("leaves the app's own controller free", () => {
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
    flush(() => {
      controller.setValue([]);
    });
    expect(screen.queryAllByRole("button", { pressed: true })).toStrictEqual([]);
  });

  it.fails("runs a toggle's own onPressedChange for a group's setValue (ui-sdk)", async () => {
    render(
      <ToggleGroup multiple aria-label="View">
        <Toggle
          value="grid"
          onPressedChange={(_, details) => {
            details.cancel();
          }}
        >
          Grid
        </Toggle>
      </ToggleGroup>,
    );
    await act("View", "setValue", ["grid"]);
    expect(screen.queryAllByRole("button", { pressed: true })).toStrictEqual([]);
  });

  it("takes no action while the groups are disabled", async () => {
    bench({ groupDisabled: true });
    const refused = await format(["bold"]);
    expect(refused.error?.message).toContain("It takes: nothing.");
    const refused2 = await act("Pin", "setPressed", true);
    expect(refused2.error?.message).toContain("It takes: nothing.");
  });

  it("keeps its value when the app cancels", async () => {
    bench({ cancel: true });
    await expect(format(["bold"])).resolves.toStrictEqual(expect.objectContaining({ ok: false }));
    expect(pressed()).toStrictEqual(["Underline", "Align start"]);
  });

  it("waits for a person on the marked group and its toggles", async () => {
    bench({ confirm: true });
    approve = false;
    await expect(format(["bold"])).resolves.toStrictEqual(expect.objectContaining({ ok: false }));
    await expect(act("Bold", "setPressed", true)).resolves.toStrictEqual(
      expect.objectContaining({ ok: false }),
    );
    approve = true;
    await expect(act("Bold", "setPressed", true)).resolves.toStrictEqual(
      expect.objectContaining({ ok: true }),
    );
  });

  it("a person presses and releases, but keeps one alignment", () => {
    bench();
    fireEvent.click(screen.getByRole("button", { name: "Underline" }));
    fireEvent.click(screen.getByRole("button", { name: "Align start" }));
    expect(pressed()).toStrictEqual(["Align start"]);
  });

  it.each(toggle.examples.filter((example) => "steps" in example))(
    "the $label example runs on its own",
    async (example) => {
      bench(example.settings);
      if (!("steps" in example)) {
        return;
      }
      const result = await agent.act({ steps: example.steps });
      expect(result).toStrictEqual(
        expect.objectContaining({
          ok: ["Format the text", "Center it", "Pin it"].includes(example.label),
        }),
      );
    },
  );
});

describe("generated code", () => {
  it("follows the settings", () => {
    expect(toggle.code({})).not.toContain("disabled");
    const code = toggle.code({
      disabled: true,
      groupDisabled: true,
      confirm: true,
      cancel: true,
      rtl: true,
    });
    for (const text of ["disabled", 'dir="rtl"', "data-agent-confirm", "details.cancel()"]) {
      expect(code).toContain(text);
    }
  });
});
