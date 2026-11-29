import { render, screen, waitFor } from "@testing-library/react";
import { createAgent } from "@ui-sdk/react/agent";
import { describe, expect, it } from "vite-plus/test";
import { button } from "@/lab/experiments/button";
import { ButtonBench } from "@/lab/experiments/button/button.bench";
import type { Settings } from "@/lab/types";

let approve = false;
const agent = createAgent({
  allow: (step) => step.confirm === undefined || step.confirm === "" || approve,
});

const title = (value: string) => ({ ref: "Title", action: "setValue", args: [value] });
const publish = { ref: "Publish", action: "press" };

const bench = (settings: Settings = {}, sources: string[] = []) =>
  render(
    <ButtonBench
      settings={settings}
      confirm={settings.confirm ? "Publishes the page" : undefined}
      onChange={(details) => {
        sources.push(details.source);
        return true;
      }}
    />,
  );

const publishButton = () => screen.getByRole("button", { name: "Publish" });
const lastAction = () => screen.getByRole<HTMLInputElement>("textbox", { name: "Last action" });

describe("Button, as an agent sees it", () => {
  it("is disabled but focusable until the title has text", () => {
    bench();
    expect(publishButton().getAttribute("aria-disabled")).toBe("true");
    expect(publishButton().hasAttribute("disabled")).toBe(false);
    expect(publishButton().getAttribute("aria-describedby")).toBeTruthy();
    const entry = agent.snapshot().find((item) => item.label === "Publish");
    expect(entry?.actions).toStrictEqual([]);
  });

  it("leaves the tab order when focusableWhenDisabled is off", () => {
    bench({ unfocusable: true });
    expect(publishButton().hasAttribute("disabled")).toBe(true);
  });

  it("a press while disabled fails and names no action", async () => {
    bench();
    const result = await agent.act({ steps: [publish] });
    expect(result.ok).toBe(false);
    expect(result.error?.message).toMatch(/^button c\d+ has nothing to press now\.$/u);
  });

  it("fills, publishes and checks the result in one call", async () => {
    const sources: string[] = [];
    bench({}, sources);
    const result = await agent.act({
      steps: [
        title("Launch notes"),
        publish,
        { ref: "Last action", action: "expect", args: ["Published Launch notes"] },
      ],
    });
    expect(result).toStrictEqual(expect.objectContaining({ ok: true }));
    expect(lastAction().value).toBe("Published Launch notes");
    expect(sources).toStrictEqual(["agent"]);
  });

  it("a rejected handler fails the step and frees the button", async () => {
    bench({ fails: true });
    const result = await agent.act({ steps: [title("Launch notes"), publish] });
    expect(result.ok).toBe(false);
    expect(result.error?.message).toContain("Couldn't publish");
    await waitFor(() => {
      expect(lastAction().value).toBe("Couldn't publish. Try again.");
    });
    expect(Object.hasOwn(publishButton().dataset, "pending")).toBe(false);
  });

  it("waits for a person on a marked press", async () => {
    bench({ confirm: true });
    await agent.act({ steps: [title("Launch notes")] });
    approve = false;
    await expect(agent.act({ steps: [publish] })).resolves.toStrictEqual(
      expect.objectContaining({ ok: false }),
    );
    expect(lastAction().value).toBe("Nothing yet");
    approve = true;
    await expect(agent.act({ steps: [publish] })).resolves.toStrictEqual(
      expect.objectContaining({ ok: true }),
    );
  });

  it("every console example names a component of this bench", () => {
    const names = new Set(["Title", "Publish", "Last action"]);
    const steps = button.examples.flatMap((example) => ("steps" in example ? example.steps : []));
    expect(steps.filter((item) => !names.has(item.ref))).toStrictEqual([]);
  });
});

describe("generated code", () => {
  it("follows the settings", () => {
    expect(button.code({})).toContain("focusableWhenDisabled");
    expect(button.code({ unfocusable: true })).not.toContain("focusableWhenDisabled");
    expect(button.code({ fails: true })).toContain('throw new Error("Couldn\'t publish")');
    expect(button.code({ confirm: true })).toContain("data-agent-confirm");
  });
});
