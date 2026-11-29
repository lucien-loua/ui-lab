import { fireEvent, render, screen } from "@testing-library/react";
import { createAgent } from "@ui-sdk/react/agent";
import { describe, expect, it, vi } from "vite-plus/test";
import { textarea } from "@/lab/experiments/textarea";
import { TextareaBench } from "@/lab/experiments/textarea/textarea.bench";
import { Input } from "@/components/ui/input";
import type { Settings } from "@/lab/types";

let approve = false;
const agent = createAgent({
  allow: (step) => step.confirm === undefined || step.confirm === "" || approve,
});

const set = async (value: unknown, ref = "Feedback") =>
  await agent.act({ steps: [{ ref, action: "setValue", args: [value] }] });

const bench = (settings: Settings = {}, sources: string[] = []) =>
  render(
    <TextareaBench
      settings={settings}
      confirm={settings.confirm ? "Changes the feedback" : undefined}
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

const area = () => screen.getByRole<HTMLTextAreaElement>("textbox", { name: "Feedback" });

describe("Textarea, as an agent sees it", () => {
  it("is a required textarea beside its Send button", () => {
    bench();
    const entry = agent.snapshot().find((item) => item.offPage !== true);
    expect([entry?.component, entry?.label, entry?.actions, entry?.required]).toStrictEqual([
      "textarea",
      "Feedback",
      ["setValue", "clear"],
      true,
    ]);
  });

  it("keeps line breaks, as the agent", async () => {
    const sources: string[] = [];
    bench({}, sources);
    await expect(set("one\ntwo")).resolves.toStrictEqual(expect.objectContaining({ ok: true }));
    expect(area().value).toBe("one\ntwo");
    expect(sources).toStrictEqual(["agent"]);
  });

  it("sends and checks in one call", async () => {
    bench();
    const result = await agent.act({
      steps: [
        { ref: "Feedback", action: "setValue", args: ["Great lab"] },
        { ref: "Send", action: "press" },
        { ref: "Last sent", action: "expect", args: ["Great lab"] },
      ],
    });
    expect(result).toStrictEqual(expect.objectContaining({ ok: true }));
    expect(area().value).toBe("");
  });

  it.each([
    ["text past maxLength", "x".repeat(161)],
    ["null", null],
    ["a list", ["a", "b"]],
    ["a boolean", true],
  ])("refuses %s and keeps its text", async (_, value) => {
    const sources: string[] = [];
    bench({}, sources);
    await set("kept");
    await expect(set(value)).resolves.toStrictEqual(expect.objectContaining({ ok: false }));
    expect(area().value).toBe("kept");
    expect(sources).toStrictEqual(["agent"]);
  });

  it("keeps its text for an object, yet the step succeeds", async () => {
    bench();
    await set("kept");
    await expect(set({ a: 1 })).resolves.toStrictEqual(expect.objectContaining({ ok: true }));
    expect(area().value).toBe("kept");
  });

  it("takes text up to maxLength, and a number as text", async () => {
    bench();
    await expect(set("x".repeat(160))).resolves.toStrictEqual(
      expect.objectContaining({ ok: true }),
    );
    await expect(set(42)).resolves.toStrictEqual(expect.objectContaining({ ok: true }));
    expect(area().value).toBe("42");
  });

  it("guards the Input the same way", async () => {
    const change = vi.fn<() => void>();
    render(<Input aria-label="Code" maxLength={3} defaultValue="ok" onValueChange={change} />);
    await set(null, "Code");
    await set({ a: 1 }, "Code");
    await set("abcd", "Code");
    expect(change).not.toHaveBeenCalled();
    expect(screen.getByRole<HTMLInputElement>("textbox", { name: "Code" }).value).toBe("ok");
    await expect(set("abc", "Code")).resolves.toStrictEqual(expect.objectContaining({ ok: true }));
  });

  it.each(["disabled", "readOnly"])("takes no action while %s", async (setting) => {
    bench({ [setting]: true });
    const refused = await set("hello");
    expect(refused.error?.message).toContain("It takes: nothing.");
  });

  it("keeps its text when the app cancels", async () => {
    bench({ cancel: true });
    await expect(set("hello")).resolves.toStrictEqual(expect.objectContaining({ ok: false }));
    expect(area().value).toBe("");
  });

  it("waits for a person on a marked field", async () => {
    bench({ confirm: true });
    approve = false;
    await expect(set("hello")).resolves.toStrictEqual(expect.objectContaining({ ok: false }));
    approve = true;
    await expect(set("hello")).resolves.toStrictEqual(expect.objectContaining({ ok: true }));
  });

  it("a person sends with the shortcut", async () => {
    bench();
    await set("Shortcut");
    fireEvent.keyDown(area(), { key: "Enter", ctrlKey: true, metaKey: false });
    fireEvent.keyDown(area(), { key: "Enter", metaKey: true });
    expect(screen.getByRole<HTMLInputElement>("textbox", { name: "Last sent" }).value).toBe(
      "Shortcut",
    );
  });

  it.each(textarea.examples.filter((example) => "steps" in example))(
    "the $label example runs on its own",
    async (example) => {
      bench(example.settings);
      if (!("steps" in example)) {
        return;
      }
      const result = await agent.act({ steps: example.steps });
      expect(result).toStrictEqual(expect.objectContaining({ ok: example.label !== "Too long" }));
    },
  );
});

describe("generated code", () => {
  it("follows the settings", () => {
    expect(textarea.code({})).not.toContain("readOnly\n");
    const code = textarea.code({ disabled: true, readOnly: true, confirm: true, cancel: true });
    for (const text of ["disabled", "readOnly", "data-agent-confirm", "details.cancel()"]) {
      expect(code).toContain(text);
    }
  });
});
