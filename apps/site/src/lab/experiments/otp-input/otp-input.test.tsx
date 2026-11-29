import { render, screen } from "@testing-library/react";
import { createAgent } from "@ui-sdk/react/agent";
import { afterEach, describe, expect, it } from "vite-plus/test";
import { otpInput } from "@/lab/experiments/otp-input";
import { OtpInputBench } from "@/lab/experiments/otp-input/otp-input.bench";
import type { Settings } from "@/lab/types";

let approve = false;
// The bridge has no destroy, so the file shares one.
const agent = createAgent({
  allow: (step) => step.confirm === undefined || step.confirm === "" || approve,
});

const enter = (value: string) => ({
  steps: [{ ref: "Verification code", action: "setValue", args: [value] }],
});
const clear = { steps: [{ ref: "Verification code", action: "clear" }] };

const bench = (settings: Settings = {}, source: string[] = []) =>
  render(
    <OtpInputBench
      settings={settings}
      confirm={settings.confirm ? "Changes the code" : undefined}
      onChange={(details) => {
        source.push(details.source);
        if (!settings.cancel) {
          return true;
        }
        details.cancel();
        return false;
      }}
    />,
  );

const typed = () => screen.getByRole<HTMLInputElement>("textbox", { name: "Verification code" });
const input = () => agent.snapshot().find((entry) => entry.component === "otp-input");

describe("OTP Input, as an agent sees it", () => {
  afterEach(() => {
    approve = false;
  });

  it("is one component with setValue and clear", () => {
    bench();
    expect(input()?.label).toBe("Verification code");
    expect(input()?.actions).toStrictEqual(["setValue", "clear"]);
  });

  it("fills the code by the field's label, as the agent", async () => {
    const source: string[] = [];
    bench({}, source);
    const result = await agent.act(enter("123456"));
    expect(result).toStrictEqual(expect.objectContaining({ ok: true }));
    expect(typed().value).toBe("123456");
    expect(source).toStrictEqual(["agent"]);
  });

  it("redacts the code everywhere the agent reads, with no mark on it", async () => {
    const events: unknown[] = [];
    const off = agent.subscribe((event) => {
      events.push(event);
    });
    bench();
    const result = await agent.act(enter("123456"));
    off();
    expect(input()?.value).toBe("[redacted]");
    expect(Object.values(result.values)).toStrictEqual(["[redacted]"]);
    expect(result.steps[0].changes?.[0].value).toBe("[redacted]");
    expect(events).toMatchObject([{ value: "[redacted]", previous: "[redacted]" }]);
    expect(JSON.stringify([input(), result, events])).not.toContain("123456");
  });

  it("an empty code is not redacted, so the agent can tell it from a filled one", async () => {
    bench();
    expect(input()?.value).toBe("");
    await agent.act(enter("123456"));
    const result = await agent.act(clear);
    expect(result.ok).toBe(true);
    expect(typed().value).toBe("");
    expect(input()?.value).toBe("");
  });

  it.each([
    ["12345", "12345"],
    ["abc123", "123"],
    ["1234567", "123456"],
    ["123-456", "123456"],
  ])("takes %s as %s without a failure the agent can read", async (sent, kept) => {
    bench();
    const result = await agent.act(enter(sent));
    expect(result).toStrictEqual(expect.objectContaining({ ok: true }));
    expect(typed().value).toBe(kept);
  });

  it("accepts letters once the pattern allows them", async () => {
    bench({ letters: true });
    await agent.act(enter("ab12cd"));
    expect(typed().value).toBe("ab12cd");
  });

  it.each(["disabled", "readOnly"])("takes no action while %s", async (setting) => {
    bench({ [setting]: true });
    expect(input()?.actions).toStrictEqual([]);
    const result = await agent.act(enter("123456"));
    expect(result.ok).toBe(false);
    expect(typed().value).toBe("");
  });

  it("keeps its code when the app cancels, but the step still reads ok", async () => {
    bench({ cancel: true });
    const result = await agent.act(enter("123456"));
    expect(typed().value).toBe("");
    expect(result.ok).toBe(true);
    expect(result.steps[0]).toMatchObject({ result: false });
  });

  it("waits for a person on a marked step", async () => {
    bench({ confirm: true });
    approve = false;
    await expect(agent.act(enter("123456"))).resolves.toStrictEqual(
      expect.objectContaining({ ok: false }),
    );
    approve = true;
    await expect(agent.act(enter("123456"))).resolves.toStrictEqual(
      expect.objectContaining({ ok: true }),
    );
  });

  it("hides the field's error text from the agent too", () => {
    bench({ invalid: true });
    expect(screen.getByText("That code has expired.")).toBeTruthy();
    const field = agent.snapshot().find((entry) => entry.component === "field");
    expect(JSON.stringify(field)).not.toContain("expired");
  });

  it("stays left to right in a right-to-left page, so a code reads the way it was typed", () => {
    const { container } = render(
      <div dir="rtl">
        <OtpInputBench settings={{}} onChange={() => true} />
      </div>,
    );
    expect(container.querySelector("[data-slot=otp-input]")?.getAttribute("dir")).toBe("ltr");
  });

  it("every console example names this component", () => {
    const steps = otpInput.examples.flatMap((example) => ("steps" in example ? example.steps : []));
    expect(steps.filter((item) => item.ref !== "Verification code")).toStrictEqual([]);
  });
});

describe("generated code", () => {
  it("follows the settings", () => {
    expect(otpInput.code({})).not.toContain("pattern");
    const code = otpInput.code({ letters: true, readOnly: true, invalid: true, cancel: true });
    for (const text of ['pattern="alphanumeric"', "readOnly", "invalid", "details.cancel()"]) {
      expect(code).toContain(text);
    }
  });
});
