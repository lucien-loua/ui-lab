import { act as reactAct, cleanup, render, screen } from "@testing-library/react";
import { createAgent } from "@ui-sdk/react/agent";
import { afterEach, describe, expect, it } from "vite-plus/test";
import { Button } from "@/components/ui/button";
import { separator } from "@/lab/experiments/separator";
import { SeparatorBench } from "@/lab/experiments/separator/separator.bench";
import type { Settings } from "@/lab/types";
import { wait } from "@/lib/wait";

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

const press = async (ref: string) => {
  const result = await agent.act({ steps: [{ ref, action: "press" }] });
  await settle();
  return result;
};

const bench = async (settings: Settings = {}) => {
  render(
    <SeparatorBench
      settings={settings}
      confirm={settings.confirm ? separator.confirm : undefined}
      onChange={() => true}
    />,
  );
  await settle();
};

// The bridge keeps listing what an earlier test left, marked as off the page.
const listed = () => agent.snapshot().filter((item) => item.offPage !== true);
const deleted = () => screen.getByRole<HTMLInputElement>("textbox", { name: "Deleted" }).value;
const done = { ok: true };

describe("Separator, as an agent sees it", () => {
  afterEach(() => {
    cleanup();
    approve = false;
    asked.length = 0;
  });

  it.each([false, true])("isn't listed, with decorative %s", async (decorative) => {
    await bench({ decorative });
    expect(listed().map((item) => item.component)).toStrictEqual(["button", "button", "input"]);
  });

  it.each(["Draft", "Account"])("reaches the %s button by its group", async (name) => {
    await bench();
    const result = await press(`${name} > Delete`);
    expect(result).toStrictEqual(expect.objectContaining(done));
    expect(deleted()).toBe(name);
  });

  it("asks which Delete is meant", async () => {
    await bench();
    const result = await press("Delete");
    expect(result.error?.message).toContain("names 2 components");
    expect(deleted()).toBe("Nothing");
  });

  it("can't reach an unnamed group", async () => {
    await bench({ unnamed: true });
    const result = await press("Draft > Delete");
    expect(result.ok).toBe(false);
  });

  it("gets no section from a labelled section, a fieldset or a heading", async () => {
    render(
      <>
        <section aria-label="Draft">
          <Button>Delete</Button>
        </section>
        <fieldset>
          <legend>Account</legend>
          <Button>Delete</Button>
        </fieldset>
        <section>
          <h3>Team</h3>
          <Button>Delete</Button>
        </section>
      </>,
    );
    await settle();
    expect(listed().map((item) => item.section)).toStrictEqual([undefined, undefined, undefined]);
  });

  it("waits for approval under data-agent-confirm", async () => {
    await bench({ confirm: true });
    const refused = await press("Account > Delete");
    expect(refused.ok).toBe(false);
    expect(asked).toContain(separator.confirm);
    expect(deleted()).toBe("Nothing");
    approve = true;
    const allowed = await press("Account > Delete");
    expect(allowed).toStrictEqual(expect.objectContaining(done));
  });
});
