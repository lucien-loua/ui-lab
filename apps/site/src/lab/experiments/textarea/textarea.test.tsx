import { fireEvent, render, screen } from "@testing-library/react";
import { createAgent } from "@ui-sdk/react/agent";
import { describe, expect, test, vi } from "vite-plus/test";
import { textarea } from "@/lab/experiments/textarea";
import { TextareaBench } from "@/lab/experiments/textarea/textarea.bench";
import { Input } from "@/components/ui/input";
import type { Settings } from "@/lab/types";

let approve = false;
const agent = createAgent({ allow: (step) => !step.confirm || approve });

const set = (value: unknown, ref = "Feedback") =>
  agent.act({ steps: [{ ref, action: "setValue", args: [value] }] });

function bench(settings: Settings = {}, sources: string[] = []) {
  return render(
    <TextareaBench
      settings={settings}
      confirm={settings.confirm ? "Changes the feedback" : undefined}
      onChange={(details) => {
        sources.push(details.source);
        if (!settings.cancel) return true;
        details.cancel();
        return false;
      }}
    />,
  );
}

const area = () => screen.getByRole<HTMLTextAreaElement>("textbox", { name: "Feedback" });

describe("Textarea, as an agent sees it", () => {
  test("is a required textarea beside its Send button", () => {
    bench();
    const [entry] = agent.snapshot().filter((item) => !item.offPage);
    expect([entry.component, entry.label, entry.actions, entry.required]).toEqual([
      "textarea",
      "Feedback",
      ["setValue", "clear"],
      true,
    ]);
  });

  test("keeps line breaks, as the agent", async () => {
    const sources: string[] = [];
    bench({}, sources);
    expect((await set("one\ntwo")).ok).toBe(true);
    expect(area().value).toBe("one\ntwo");
    expect(sources).toEqual(["agent"]);
  });

  test("sends and checks in one call", async () => {
    bench();
    const result = await agent.act({
      steps: [
        { ref: "Feedback", action: "setValue", args: ["Great lab"] },
        { ref: "Send", action: "press" },
        { ref: "Last sent", action: "expect", args: ["Great lab"] },
      ],
    });
    expect(result.ok, result.error?.message).toBe(true);
    expect(area().value).toBe("");
  });

  test.each([
    ["text past maxLength", "x".repeat(161)],
    ["null", null],
    ["a list", ["a", "b"]],
    ["a boolean", true],
  ])("refuses %s and keeps its text", async (_, value) => {
    const sources: string[] = [];
    bench({}, sources);
    await set("kept");
    expect((await set(value)).ok).toBe(false);
    expect(area().value).toBe("kept");
    expect(sources).toEqual(["agent"]);
  });

  test("keeps its text for an object, yet the step succeeds", async () => {
    bench();
    await set("kept");
    expect((await set({ a: 1 })).ok).toBe(true);
    expect(area().value).toBe("kept");
  });

  test("takes text up to maxLength, and a number as text", async () => {
    bench();
    expect((await set("x".repeat(160))).ok).toBe(true);
    expect((await set(42)).ok).toBe(true);
    expect(area().value).toBe("42");
  });

  test("guards the Input the same way", async () => {
    const change = vi.fn();
    render(<Input aria-label="Code" maxLength={3} defaultValue="ok" onValueChange={change} />);
    for (const value of [null, { a: 1 }, "abcd"]) await set(value, "Code");
    expect(change).not.toHaveBeenCalled();
    expect(screen.getByRole<HTMLInputElement>("textbox", { name: "Code" }).value).toBe("ok");
    expect((await set("abc", "Code")).ok).toBe(true);
  });

  test.each(["disabled", "readOnly"])("takes no action while %s", async (setting) => {
    bench({ [setting]: true });
    expect((await set("hello")).error?.message).toContain("It takes: nothing.");
  });

  test("keeps its text when the app cancels", async () => {
    bench({ cancel: true });
    expect((await set("hello")).ok).toBe(false);
    expect(area().value).toBe("");
  });

  test("waits for a person on a marked field", async () => {
    bench({ confirm: true });
    approve = false;
    expect((await set("hello")).ok).toBe(false);
    approve = true;
    expect((await set("hello")).ok).toBe(true);
  });

  test("a person sends with the shortcut", async () => {
    bench();
    await set("Shortcut");
    fireEvent.keyDown(area(), { key: "Enter", ctrlKey: true, metaKey: false });
    fireEvent.keyDown(area(), { key: "Enter", metaKey: true });
    expect(screen.getByRole<HTMLInputElement>("textbox", { name: "Last sent" }).value).toBe(
      "Shortcut",
    );
  });

  test.each(textarea.examples.filter((example) => "steps" in example))(
    "the $label example runs on its own",
    async (example) => {
      bench(example.settings);
      if (!("steps" in example)) return;
      const result = await agent.act({ steps: example.steps });
      expect(result.ok, result.error?.message).toBe(example.label !== "Too long");
    },
  );
});

describe("generated code", () => {
  test("follows the settings", () => {
    expect(textarea.code({})).not.toContain("readOnly\n");
    const code = textarea.code({ disabled: true, readOnly: true, confirm: true, cancel: true });
    for (const text of ["disabled", "readOnly", "data-agent-confirm", "details.cancel()"])
      expect(code).toContain(text);
  });
});
