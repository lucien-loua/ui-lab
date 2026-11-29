import { fireEvent, render, screen } from "@testing-library/react";
import { createAgent } from "@ui-sdk/react/agent";
import { describe, expect, test } from "vite-plus/test";
import { input } from "@/lab/experiments/input";
import { InputBench } from "@/lab/experiments/input/input.bench";
import type { Settings } from "@/lab/types";

let approve = false;
const agent = createAgent({ allow: (step) => !step.confirm || approve });

const set = (value: unknown) => ({
  steps: [{ ref: "Website", action: "setValue", args: [value] }],
});
const clear = { steps: [{ ref: "Website", action: "clear" }] };

function bench(settings: Settings = {}, sources: string[] = []) {
  return render(
    <InputBench
      settings={settings}
      confirm={settings.confirm ? "Changes the website" : undefined}
      onChange={(details) => {
        sources.push(details.source);
        if (!settings.cancel) return true;
        details.cancel();
        return false;
      }}
    />,
  );
}

const field = () => screen.getByRole<HTMLInputElement>("textbox", { name: "Website" });

describe("Input, as an agent sees it", () => {
  test("is one component, and the Clear button is not another", () => {
    bench();
    const entries = agent.snapshot().filter((entry) => !entry.offPage);
    expect(entries.map((entry) => [entry.component, entry.label, entry.actions])).toEqual([
      ["input", "Website", ["setValue", "clear"]],
    ]);
    expect(entries[0].value).toBe("hollisgrant.com");
  });

  test("sets a value, as the agent", async () => {
    const sources: string[] = [];
    bench({}, sources);
    const result = await agent.act(set("ada.dev"));
    expect(result.ok, result.error?.message).toBe(true);
    expect(field().value).toBe("ada.dev");
    expect(sources).toEqual(["agent"]);
  });

  test("clear empties it", async () => {
    bench();
    expect((await agent.act(clear)).ok).toBe(true);
    expect(field().value).toBe("");
  });

  test("expect reads the value back, and fails with what it holds", async () => {
    bench();
    await agent.act(set("ada.dev"));
    expect(
      (await agent.act({ steps: [{ ref: "Website", action: "expect", args: ["ada.dev"] }] })).ok,
    ).toBe(true);
    const wrong = await agent.act({
      steps: [{ ref: "Website", action: "expect", args: ["other"] }],
    });
    expect(wrong.ok).toBe(false);
  });

  test("the Clear button shows once there is text, empties it and returns focus", async () => {
    bench();
    await agent.act(clear);
    expect(screen.queryByRole("button", { name: "Clear" })).toBeNull();
    await agent.act(set("ada.dev"));
    fireEvent.click(screen.getByRole("button", { name: "Clear" }));
    expect(field().value).toBe("");
    expect(document.activeElement).toBe(field());
    expect(screen.queryByRole("button", { name: "Clear" })).toBeNull();
  });

  test("the Clear button is not for the agent: it empties the input with clear instead", async () => {
    bench();
    await agent.act(clear);
    await agent.act(set("ada.dev"));
    const result = await agent.act({
      steps: [{ ref: "Website", action: "press", args: ["Clear"] }],
    });
    expect(result.ok).toBe(false);
    expect(result.error?.message).toMatch(/^input c\d+ has nothing to press now\.$/);
    expect(field().value).toBe("ada.dev");
  });

  test("shows the Clear button of a filled input a moment after the first render", async () => {
    bench();
    expect(await screen.findByRole("button", { name: "Clear" })).toBeTruthy();
  });

  test.fails("shows it with the first render (vercel-labs/ui#1535)", () => {
    bench();
    expect(screen.getByRole("button", { name: "Clear" })).toBeTruthy();
  });

  test.each(["disabled", "readOnly"])("takes no action while %s", async (setting) => {
    bench({ [setting]: true });
    const result = await agent.act(set("ada.dev"));
    expect(result.ok).toBe(false);
    expect(field().value).toBe("hollisgrant.com");
  });

  test("marks the input invalid and shows the app's error", () => {
    bench({ invalid: true });
    expect(field().getAttribute("aria-invalid")).toBe("true");
    expect(screen.getByText("That website is already taken.")).toBeTruthy();
  });

  test("keeps its text when the app cancels", async () => {
    bench({ cancel: true });
    expect((await agent.act(set("ada.dev"))).ok).toBe(false);
    expect(field().value).toBe("hollisgrant.com");
  });

  test("waits for a person on a marked step", async () => {
    bench({ confirm: true });
    approve = false;
    expect((await agent.act(set("ada.dev"))).ok).toBe(false);
    approve = true;
    expect((await agent.act(set("ada.dev"))).ok).toBe(true);
  });
});

describe("generated code", () => {
  test("follows the settings", () => {
    expect(input.code({})).not.toContain("FieldError");
    expect(input.code({})).toContain('<InputGroup dir="ltr">');
    for (const [settings, text] of [
      [{ invalid: true }, "FieldError match"],
      [{ readOnly: true }, "readOnly"],
      [{ disabled: true }, "disabled"],
      [{ cancel: true }, "details.cancel()"],
      [{ confirm: true }, "data-agent-confirm"],
    ] as [Settings, string][])
      expect(input.code(settings)).toContain(text);
  });
});
