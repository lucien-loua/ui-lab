import { fireEvent, render, screen } from "@testing-library/react";
import { createAgent } from "@ui-sdk/react/agent";
import { describe, expect, test } from "vite-plus/test";
import { checkbox } from "@/lab/experiments/checkbox";
import { CheckboxBench } from "@/lab/experiments/checkbox/checkbox.bench";
import type { Settings } from "@/lab/types";

let approve = false;
const agent = createAgent({ allow: (step) => !step.confirm || approve });

const group = "Notification channels";
const act = (ref: string, action: string, ...args: unknown[]) =>
  agent.act({ steps: [{ ref, action, args }] });

function bench(settings: Settings = {}, sources: string[] = []) {
  return render(
    <CheckboxBench
      settings={settings}
      confirm={settings.confirm ? "Changes the notification channels" : undefined}
      onChange={(details) => {
        sources.push(details.source);
        if (!settings.cancel) return true;
        details.cancel();
        return false;
      }}
    />,
  );
}

// All channels, Email, Push, SMS.
const boxes = () => screen.getAllByRole("checkbox").map((box) => box.getAttribute("aria-checked"));
const start = ["mixed", "true", "false", "false"];

describe("Checkbox, as an agent sees it", () => {
  test("lists each box and the group", () => {
    bench();
    const entries = agent.snapshot().filter((entry) => !entry.offPage);
    expect(entries.map((entry) => [entry.label, entry.actions])).toEqual([
      ["All channels", ["setChecked"]],
      ["Email", ["setChecked"]],
      ["Push", ["setChecked"]],
      ["SMS", ["setChecked"]],
      [group, ["setValue", "setAll"]],
    ]);
  });

  test("checks one box, as the agent", async () => {
    const sources: string[] = [];
    bench({}, sources);
    expect((await act("Push", "setChecked", true)).ok).toBe(true);
    expect(boxes()).toEqual(["mixed", "true", "true", "false"]);
    expect(sources).toEqual(["agent"]);
  });

  test("checks every box from the parent", async () => {
    bench();
    expect((await act("All channels", "setChecked", true)).ok).toBe(true);
    expect(boxes()).toEqual(["true", "true", "true", "true"]);
  });

  test("replaces the list, and takes one string as a list", async () => {
    bench();
    expect((await act(group, "setValue", ["push", "sms"])).ok).toBe(true);
    expect(boxes()).toEqual(["mixed", "false", "true", "true"]);
    expect((await act(group, "setValue", "email")).ok).toBe(true);
    expect(boxes()).toEqual(start);
  });

  test("unchecks all through the group", async () => {
    bench();
    expect((await act(group, "setAll", false)).ok).toBe(true);
    expect(boxes()).toEqual(["false", "false", "false", "false"]);
  });

  test("refuses an unknown value", async () => {
    const sources: string[] = [];
    bench({}, sources);
    expect((await act(group, "setValue", ["pigeon"])).ok).toBe(false);
    expect(boxes()).toEqual(start);
    expect(sources).toEqual([]);
  });

  test("takes a box's label for its value", async () => {
    bench();
    expect((await act(group, "setValue", ["Push"])).ok).toBe(true);
    expect(boxes()).toEqual(["mixed", "false", "true", "false"]);
  });

  test("refuses to check a disabled box through the group", async () => {
    bench({ disabled: true });
    expect((await act(group, "setValue", ["sms"])).ok).toBe(false);
    expect(boxes()).toEqual(start);
    expect((await act(group, "setValue", ["push"])).ok).toBe(true);
  });

  test("checks the other boxes from the parent, yet reports it didn't take", async () => {
    bench({ disabled: true });
    const result = await act("All channels", "setChecked", true);
    expect(result.error?.message).toContain("didn't take");
    expect(boxes()).toEqual(["mixed", "true", "true", "false"]);
  });

  test("unchecks everything when the parent is asked to be mixed", async () => {
    bench();
    expect((await act("All channels", "setChecked", "indeterminate")).ok).toBe(true);
    expect(boxes()).toEqual(["false", "false", "false", "false"]);
  });

  test.each([
    ["disabled", "SMS"],
    ["readOnly", "Push"],
  ])("takes no action while %s", async (setting, ref) => {
    bench({ [setting]: true });
    const result = await act(ref, "setChecked", true);
    expect(result.error?.message).toContain("It takes: nothing.");
    expect(boxes()).toEqual(start);
  });

  test("keeps its boxes when the app cancels", async () => {
    bench({ cancel: true });
    expect((await act("Push", "setChecked", true)).ok).toBe(false);
    expect(boxes()).toEqual(start);
  });

  test("waits for a person on any box of a marked group", async () => {
    bench({ confirm: true });
    approve = false;
    expect((await act("Push", "setChecked", true)).ok).toBe(false);
    approve = true;
    expect((await act("Push", "setChecked", true)).ok).toBe(true);
  });

  test("a person checks a box by its label", () => {
    bench();
    fireEvent.click(screen.getByText("Push"));
    expect(boxes()).toEqual(["mixed", "true", "true", "false"]);
  });

  test.each(checkbox.examples.filter((example) => "steps" in example))(
    "the $label example runs on its own",
    async (example) => {
      bench(example.settings);
      if (!("steps" in example)) return;
      const result = await agent.act({ steps: example.steps });
      expect(result.ok).toBe(example.label !== "Unknown value");
    },
  );
});

describe("generated code", () => {
  test("follows the settings", () => {
    expect(checkbox.code({})).not.toContain("disabled");
    const code = checkbox.code({ disabled: true, readOnly: true, confirm: true, cancel: true });
    for (const text of ["disabled", "readOnly", "data-agent-confirm", "details.cancel()"])
      expect(code).toContain(text);
  });
});
