import { render, screen, waitFor } from "@testing-library/react";
import { createAgent } from "@ui-sdk/react/agent";
import { describe, expect, test } from "vite-plus/test";
import { button } from "@/lab/experiments/button";
import { ButtonBench } from "@/lab/experiments/button/button.bench";
import type { Settings } from "@/lab/types";

let approve = false;
const agent = createAgent({ allow: (step) => !step.confirm || approve });

const title = (value: string) => ({ ref: "Title", action: "setValue", args: [value] });
const publish = { ref: "Publish", action: "press" };

function bench(settings: Settings = {}, sources: string[] = []) {
  return render(
    <ButtonBench
      settings={settings}
      confirm={settings.confirm ? "Publishes the page" : undefined}
      onChange={(details) => {
        sources.push(details.source);
        return true;
      }}
    />,
  );
}

const publishButton = () => screen.getByRole("button", { name: "Publish" });
const lastAction = () => screen.getByRole<HTMLInputElement>("textbox", { name: "Last action" });

describe("Button, as an agent sees it", () => {
  test("is disabled but focusable until the title has text", () => {
    bench();
    expect(publishButton().getAttribute("aria-disabled")).toBe("true");
    expect(publishButton().hasAttribute("disabled")).toBe(false);
    expect(publishButton().getAttribute("aria-describedby")).toBeTruthy();
    const entry = agent.snapshot().find((item) => item.label === "Publish");
    expect(entry?.actions).toEqual([]);
  });

  test("leaves the tab order when focusableWhenDisabled is off", () => {
    bench({ unfocusable: true });
    expect(publishButton().hasAttribute("disabled")).toBe(true);
  });

  test("a press while disabled fails and names no action", async () => {
    bench();
    const result = await agent.act({ steps: [publish] });
    expect(result.ok).toBe(false);
    expect(result.error?.message).toMatch(/^button c\d+ has nothing to press now\.$/);
  });

  test("fills, publishes and checks the result in one call", async () => {
    const sources: string[] = [];
    bench({}, sources);
    const result = await agent.act({
      steps: [
        title("Launch notes"),
        publish,
        { ref: "Last action", action: "expect", args: ["Published Launch notes"] },
      ],
    });
    expect(result.ok, result.error?.message).toBe(true);
    expect(lastAction().value).toBe("Published Launch notes");
    expect(sources).toEqual(["agent"]);
  });

  test("a rejected handler fails the step and frees the button", async () => {
    bench({ fails: true });
    const result = await agent.act({ steps: [title("Launch notes"), publish] });
    expect(result.ok).toBe(false);
    expect(result.error?.message).toContain("Couldn't publish");
    await waitFor(() => expect(lastAction().value).toBe("Couldn't publish. Try again."));
    expect(publishButton().hasAttribute("data-pending")).toBe(false);
  });

  test("waits for a person on a marked press", async () => {
    bench({ confirm: true });
    await agent.act({ steps: [title("Launch notes")] });
    approve = false;
    expect((await agent.act({ steps: [publish] })).ok).toBe(false);
    expect(lastAction().value).toBe("Nothing yet");
    approve = true;
    expect((await agent.act({ steps: [publish] })).ok).toBe(true);
  });

  test("every console example names a component of this bench", () => {
    const names = ["Title", "Publish", "Last action"];
    for (const example of button.examples) {
      if ("steps" in example)
        expect(example.steps.every((item) => names.includes(item.ref))).toBe(true);
    }
  });
});

describe("generated code", () => {
  test("follows the settings", () => {
    expect(button.code({})).toContain("focusableWhenDisabled");
    expect(button.code({ unfocusable: true })).not.toContain("focusableWhenDisabled");
    expect(button.code({ fails: true })).toContain('throw new Error("Couldn\'t publish")');
    expect(button.code({ confirm: true })).toContain("data-agent-confirm");
  });
});
