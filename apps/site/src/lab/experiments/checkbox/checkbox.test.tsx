import { fireEvent, render, screen } from "@testing-library/react";
import { createAgent } from "@ui-sdk/react/agent";
import { describe, expect, it } from "vite-plus/test";
import { checkbox } from "@/lab/experiments/checkbox";
import { CheckboxBench } from "@/lab/experiments/checkbox/checkbox.bench";
import type { Settings } from "@/lab/types";

let approve = false;
const agent = createAgent({
  allow: (step) => step.confirm === undefined || step.confirm === "" || approve,
});

const group = "Notification channels";
const act = async (ref: string, action: string, ...args: unknown[]) =>
  await agent.act({ steps: [{ ref, action, args }] });

const bench = (settings: Settings = {}, sources: string[] = []) =>
  render(
    <CheckboxBench
      settings={settings}
      confirm={settings.confirm ? "Changes the notification channels" : undefined}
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

// All channels, Email, Push, SMS.
const boxes = () => screen.getAllByRole("checkbox").map((box) => box.getAttribute("aria-checked"));
const start = ["mixed", "true", "false", "false"];

describe("Checkbox, as an agent sees it", () => {
  it("lists each box and the group", () => {
    bench();
    const entries = agent.snapshot().filter((entry) => entry.offPage !== true);
    expect(entries.map((entry) => [entry.label, entry.actions])).toStrictEqual([
      ["All channels", ["setChecked"]],
      ["Email", ["setChecked"]],
      ["Push", ["setChecked"]],
      ["SMS", ["setChecked"]],
      [group, ["setValue", "setAll"]],
    ]);
  });

  it("checks one box, as the agent", async () => {
    const sources: string[] = [];
    bench({}, sources);
    await expect(act("Push", "setChecked", true)).resolves.toStrictEqual(
      expect.objectContaining({ ok: true }),
    );
    expect(boxes()).toStrictEqual(["mixed", "true", "true", "false"]);
    expect(sources).toStrictEqual(["agent"]);
  });

  it("checks every box from the parent", async () => {
    bench();
    await expect(act("All channels", "setChecked", true)).resolves.toStrictEqual(
      expect.objectContaining({ ok: true }),
    );
    expect(boxes()).toStrictEqual(["true", "true", "true", "true"]);
  });

  it("replaces the list, and takes one string as a list", async () => {
    bench();
    await expect(act(group, "setValue", ["push", "sms"])).resolves.toStrictEqual(
      expect.objectContaining({ ok: true }),
    );
    expect(boxes()).toStrictEqual(["mixed", "false", "true", "true"]);
    await expect(act(group, "setValue", "email")).resolves.toStrictEqual(
      expect.objectContaining({ ok: true }),
    );
    expect(boxes()).toStrictEqual(start);
  });

  it("unchecks all through the group", async () => {
    bench();
    await expect(act(group, "setAll", false)).resolves.toStrictEqual(
      expect.objectContaining({ ok: true }),
    );
    expect(boxes()).toStrictEqual(["false", "false", "false", "false"]);
  });

  it("refuses an unknown value", async () => {
    const sources: string[] = [];
    bench({}, sources);
    await expect(act(group, "setValue", ["pigeon"])).resolves.toStrictEqual(
      expect.objectContaining({ ok: false }),
    );
    expect(boxes()).toStrictEqual(start);
    expect(sources).toStrictEqual([]);
  });

  it("takes a box's label for its value", async () => {
    bench();
    await expect(act(group, "setValue", ["Push"])).resolves.toStrictEqual(
      expect.objectContaining({ ok: true }),
    );
    expect(boxes()).toStrictEqual(["mixed", "false", "true", "false"]);
  });

  it("refuses to check a disabled box through the group", async () => {
    bench({ disabled: true });
    await expect(act(group, "setValue", ["sms"])).resolves.toStrictEqual(
      expect.objectContaining({ ok: false }),
    );
    expect(boxes()).toStrictEqual(start);
    await expect(act(group, "setValue", ["push"])).resolves.toStrictEqual(
      expect.objectContaining({ ok: true }),
    );
  });

  it("checks the other boxes from the parent, yet reports it didn't take", async () => {
    bench({ disabled: true });
    const result = await act("All channels", "setChecked", true);
    expect(result.error?.message).toContain("didn't take");
    expect(boxes()).toStrictEqual(["mixed", "true", "true", "false"]);
  });

  it("unchecks everything when the parent is asked to be mixed", async () => {
    bench();
    await expect(act("All channels", "setChecked", "indeterminate")).resolves.toStrictEqual(
      expect.objectContaining({ ok: true }),
    );
    expect(boxes()).toStrictEqual(["false", "false", "false", "false"]);
  });

  it.each([
    ["disabled", "SMS"],
    ["readOnly", "Push"],
  ])("takes no action while %s", async (setting, ref) => {
    bench({ [setting]: true });
    const result = await act(ref, "setChecked", true);
    expect(result.error?.message).toContain("It takes: nothing.");
    expect(boxes()).toStrictEqual(start);
  });

  it("keeps its boxes when the app cancels", async () => {
    bench({ cancel: true });
    await expect(act("Push", "setChecked", true)).resolves.toStrictEqual(
      expect.objectContaining({ ok: false }),
    );
    expect(boxes()).toStrictEqual(start);
  });

  it("waits for a person on any box of a marked group", async () => {
    bench({ confirm: true });
    approve = false;
    await expect(act("Push", "setChecked", true)).resolves.toStrictEqual(
      expect.objectContaining({ ok: false }),
    );
    approve = true;
    await expect(act("Push", "setChecked", true)).resolves.toStrictEqual(
      expect.objectContaining({ ok: true }),
    );
  });

  it("a person checks a box by its label", () => {
    bench();
    fireEvent.click(screen.getByText("Push"));
    expect(boxes()).toStrictEqual(["mixed", "true", "true", "false"]);
  });

  it.each(checkbox.examples.filter((example) => "steps" in example))(
    "the $label example runs on its own",
    async (example) => {
      bench(example.settings);
      if (!("steps" in example)) {
        return;
      }
      const result = await agent.act({ steps: example.steps });
      expect(result.ok).toBe(example.label !== "Unknown value");
    },
  );
});

describe("generated code", () => {
  it("follows the settings", () => {
    expect(checkbox.code({})).not.toContain("disabled");
    const code = checkbox.code({ disabled: true, readOnly: true, confirm: true, cancel: true });
    for (const text of ["disabled", "readOnly", "data-agent-confirm", "details.cancel()"]) {
      expect(code).toContain(text);
    }
  });
});
