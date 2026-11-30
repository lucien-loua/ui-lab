import { act as reactAct, cleanup, render, screen } from "@testing-library/react";
import { createAgent } from "@ui-sdk/react/agent";
import { afterEach, describe, expect, it } from "vite-plus/test";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { label } from "@/lab/experiments/label";
import { LabelBench } from "@/lab/experiments/label/label.bench";
import type { Settings } from "@/lab/types";
import { wait } from "@/lab/lib/wait";

let approve = false;
const asked: (string | undefined)[] = [];
const agent = createAgent({
  allow: (step) => {
    asked.push(step.confirm);
    return step.confirm === undefined || step.confirm === "" || approve;
  },
});

const settle = async () => {
  await reactAct(async () => {
    await wait(30);
  });
};

const act = async (ref: string, action: string, ...args: unknown[]) => {
  const result = await agent.act({ steps: [{ ref, action, args }] });
  await settle();
  return result;
};

const bench = async (settings: Settings = {}) => {
  render(
    <LabelBench
      settings={settings}
      confirm={settings.confirm ? label.confirm : undefined}
      onChange={(details) => {
        if (!settings.cancel) {
          return true;
        }
        details.cancel();
        return false;
      }}
    />,
  );
  await settle();
};

const listed = () => agent.snapshot().filter((item) => item.offPage !== true);
const names = () => listed().map((item) => item.label);
const done = { ok: true };

describe("Label, as an agent sees it", () => {
  afterEach(() => {
    cleanup();
    approve = false;
    asked.length = 0;
  });

  it("names every control, and isn't listed itself", async () => {
    await bench();
    expect(listed().map((item) => [item.component, item.label])).toStrictEqual([
      ["input", "Personal email"],
      ["input", "Work email"],
      ["radio", "Plan"],
      ["switch", "Product updates"],
    ]);
  });

  it.each([
    ["Personal email", "setValue", "ada@example.com"],
    ["Plan", "setValue", "pro"],
    ["Product updates", "setChecked", true],
  ])("reaches %s by its label", async (ref, action, value) => {
    await bench();
    const result = await act(ref, action, value);
    expect(result).toStrictEqual(expect.objectContaining(done));
  });

  it("has nothing to press", async () => {
    await bench();
    const result = await act("Product updates", "press");
    expect(result.error?.message).toContain("nothing to press");
  });

  it("asks for a ref when one name holds another's word", async () => {
    await bench({ overlap: true });
    const result = await act("Email", "setValue", "ada@example.com");
    expect(result.error?.message).toContain("names 2 components");
  });

  it("takes a hint written in the label into the name", async () => {
    await bench({ hintInside: true });
    expect(names().join(",")).toContain("we never share it");
  });

  it("keeps a control's own aria-label", async () => {
    render(
      <>
        <Label htmlFor="own">Email</Label>
        <Input id="own" aria-label="Address" />
      </>,
    );
    await settle();
    expect(names()).toStrictEqual(["Address"]);
  });

  it("does nothing with a confirm mark", async () => {
    render(
      <>
        <Label htmlFor="marked" data-agent-confirm="Sure">
          Email
        </Label>
        <Input id="marked" defaultValue="ada@example.com" />
      </>,
    );
    await settle();
    expect(listed()[0]).toStrictEqual(expect.objectContaining({ value: "ada@example.com" }));
    const result = await act("Email", "setValue", "x@example.com");
    expect(result).toStrictEqual(expect.objectContaining(done));
    expect(screen.getByRole<HTMLInputElement>("textbox").value).toBe("x@example.com");
  });

  it("names nothing with a secret mark, and leaves the value readable", async () => {
    render(
      <>
        <Label htmlFor="marked" data-agent-secret="">
          Email
        </Label>
        <Input id="marked" defaultValue="ada@example.com" />
      </>,
    );
    await settle();
    expect(listed()[0]).toStrictEqual(expect.objectContaining({ value: "ada@example.com" }));
    const result = await act("Email", "setValue", "x@example.com");
    expect(result.error?.message).toContain('No component "Email"');
  });

  it("fails a change the app cancels", async () => {
    await bench({ cancel: true });
    const result = await act("Personal email", "setValue", "ada@example.com");
    expect(result.ok).toBe(false);
  });

  it("waits for approval under data-agent-confirm on the control", async () => {
    await bench({ confirm: true });
    const refused = await act("Personal email", "setValue", "ada@example.com");
    expect(refused.ok).toBe(false);
    expect(asked).toContain(label.confirm);
    approve = true;
    const allowed = await act("Personal email", "setValue", "ada@example.com");
    expect(allowed).toStrictEqual(expect.objectContaining(done));
  });
});
