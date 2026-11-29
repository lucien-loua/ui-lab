import { render, screen } from "@testing-library/react";
import { createAgent } from "@ui-sdk/react/agent";
import { describe, expect, it } from "vite-plus/test";
import { field } from "@/lab/experiments/field";
import { FieldBench } from "@/lab/experiments/field/field.bench";
import type { Settings } from "@/lab/types";

let approve = false;
// The bridge has no destroy, so the file shares one.
const agent = createAgent({
  allow: (step) => step.confirm === undefined || step.confirm === "" || approve,
});

const fill = (value: string) => ({
  steps: [{ ref: "Email", action: "setValue", args: [value] }],
});

const bench = (settings: Settings = {}, source: string[] = []) =>
  render(
    <FieldBench
      settings={settings}
      confirm={settings.confirm ? "Changes the email" : undefined}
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

const press = { steps: [{ ref: "Subscribe", action: "press" }] };

const input = () => screen.getByRole<HTMLInputElement>("textbox", { name: "Email" });
const visible = () => agent.snapshot().filter((entry) => entry.offPage !== true);

describe("Field, as an agent sees it", () => {
  it("shows the input and the button, not the field", () => {
    bench();
    expect(visible().map((entry) => entry.component)).toStrictEqual(["input", "button"]);
    expect(visible()[0].label).toBe("Email");
  });

  it("fills the input by the field's label, as the agent", async () => {
    const source: string[] = [];
    bench({}, source);
    const result = await agent.act(fill("ada@example.com"));
    expect(result).toStrictEqual(expect.objectContaining({ ok: true }));
    expect(input().value).toBe("ada@example.com");
    expect(source).toStrictEqual(["agent"]);
  });

  it("takes an invalid value without an error before a submit", async () => {
    bench({ required: true });
    await expect(agent.act(fill("ada"))).resolves.toStrictEqual(
      expect.objectContaining({ ok: true }),
    );
    expect(input().getAttribute("aria-invalid")).toBeNull();
    expect(visible().some((entry) => entry.component === "field")).toBe(false);
  });

  it("a press that the form refuses still succeeds, and the field appears with its error", async () => {
    bench({ required: true });
    const result = await agent.act(press);
    expect(result.ok).toBe(true);
    expect(screen.queryByRole("textbox", { name: "Subscribed" })).toBeNull();
    expect(input().getAttribute("aria-invalid")).toBe("true");
    const [appeared] = result.appeared ?? [];
    expect(appeared?.component).toBe("field");
    expect(appeared?.text).toContain("Enter your email address.");
  });

  it("after a refused submit, a new value updates the error without reporting it", async () => {
    bench({ required: true });
    await agent.act(press);
    const result = await agent.act(fill("ada"));
    expect(result.ok).toBe(true);
    expect(result.appeared).toStrictEqual([]);
    const wrapper = visible().find((entry) => entry.component === "field");
    expect(wrapper?.text).toContain("Enter an email address like ada@example.com.");
  });

  it("lists its errors as text", async () => {
    bench({ required: true });
    await agent.act(press);
    const wrapper = visible().find((entry) => entry.component === "field");
    expect(wrapper?.errors).toStrictEqual(["Enter your email address."]);
  });

  it("submits once the value is valid", async () => {
    bench({ required: true });
    const result = await agent.act({ steps: [...fill("ada@example.com").steps, ...press.steps] });
    expect(result).toStrictEqual(expect.objectContaining({ ok: true }));
    expect(screen.getByRole<HTMLInputElement>("textbox", { name: "Subscribed" }).value).toBe(
      "ada@example.com",
    );
  });

  it("shows its own English messages by default, and the browser's with an empty FieldError", async () => {
    const view = bench({ required: true });
    await agent.act(press);
    expect(screen.getByText("Enter your email address.")).toBeTruthy();
    view.unmount();
    bench({ required: true, native: true });
    await agent.act(press);
    expect(screen.queryByText("Enter your email address.")).toBeNull();
    expect(input().validationMessage).not.toBe("");
  });

  it("an error from the app shows at once", () => {
    bench({ invalid: true });
    expect(screen.getByText("This email is already taken.")).toBeTruthy();
    const wrapper = visible().find((entry) => entry.component === "field");
    expect(wrapper?.text).toContain("This email is already taken.");
  });

  it("changes nothing while disabled", async () => {
    bench({ disabled: true });
    await expect(agent.act(fill("ada@example.com"))).resolves.toStrictEqual(
      expect.objectContaining({ ok: false }),
    );
    expect(input().value).toBe("");
  });

  it("keeps its value when the app cancels", async () => {
    bench({ cancel: true });
    await expect(agent.act(fill("ada@example.com"))).resolves.toStrictEqual(
      expect.objectContaining({ ok: false }),
    );
    expect(input().value).toBe("");
  });

  it("waits for a person on a marked step", async () => {
    bench({ confirm: true });
    approve = false;
    await expect(agent.act(fill("ada@example.com"))).resolves.toStrictEqual(
      expect.objectContaining({ ok: false }),
    );
    approve = true;
    await expect(agent.act(fill("ada@example.com"))).resolves.toStrictEqual(
      expect.objectContaining({ ok: true }),
    );
  });

  it("every console example names a part of the bench", () => {
    const steps = field.examples.flatMap((example) => ("steps" in example ? example.steps : []));
    expect(
      steps.filter((step) => !["Email", "Subscribe", "Subscribed"].includes(step.ref)),
    ).toStrictEqual([]);
  });
});

describe("generated code", () => {
  it("follows the settings", () => {
    expect(field.code({})).not.toContain("required");
    const code = field.code({ required: true, invalid: true, confirm: true, cancel: true });
    for (const text of ["required", "invalid", "data-agent-confirm", "details.cancel()"]) {
      expect(code).toContain(text);
    }
    expect(field.code({})).toContain('match="typeMismatch"');
    expect(field.code({ native: true })).not.toContain("match=");
  });
});
