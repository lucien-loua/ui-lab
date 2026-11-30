import { act as reactAct, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { createAgent } from "@ui-sdk/react/agent";
import { afterEach, describe, expect, it } from "vite-plus/test";
import { autocomplete } from "@/lab/experiments/autocomplete";
import { AutocompleteBench } from "@/lab/experiments/autocomplete/autocomplete.bench";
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

const ref = "Favorite fruit";
const act = async (...steps: { ref: string; action: string; args?: unknown[] }[]) =>
  await agent.act({ steps });
const setFruit = (value: unknown) => ({ ref, action: "setValue", args: [value] });

const bench = (settings: Settings = {}, source: string[] = []) =>
  render(
    <AutocompleteBench
      settings={settings}
      confirm={settings.confirm ? autocomplete.confirm : undefined}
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

const input = () => screen.getByRole<HTMLInputElement>("combobox", { name: ref });
const entry = () => agent.snapshot().find((item) => item.component === "autocomplete");
const read = async (query: { within: string; text?: string }) => {
  const result = await agent.query(query);
  if (!Array.isArray(result)) {
    throw new TypeError(result.error);
  }
  return result[0];
};
const settle = async () => {
  await reactAct(async () => {
    await wait(60);
  });
};

describe("Autocomplete, as an agent sees it", () => {
  afterEach(() => {
    cleanup();
    approve = false;
    asked.length = 0;
  });

  it("is listed once, under its label, with setOpen, setValue and clear", () => {
    bench();
    const entries = agent.snapshot().filter((item) => item.offPage !== true);
    expect(entries.map((item) => item.label)).toStrictEqual([ref]);
    expect(entry()?.actions).toStrictEqual(["setOpen", "setValue", "clear"]);
    expect(entry()?.value).toBe("");
  });

  it("sets its text as the agent", async () => {
    const source: string[] = [];
    bench({}, source);
    const result = await act(setFruit("Mango"));
    expect(result).toStrictEqual(expect.objectContaining({ ok: true }));
    expect(input().value).toBe("Mango");
    expect(source).toStrictEqual(["agent"]);
  });

  it("takes text that isn't a suggestion, and the text of a disabled one", async () => {
    bench();
    await act(setFruit("Kiwi"));
    expect(input().value).toBe("Kiwi");
    await act(setFruit("Durian"));
    expect(input().value).toBe("Durian");
  });

  it("turns a number into its text", async () => {
    bench();
    const result = await act(setFruit(3));
    expect(result).toStrictEqual(expect.objectContaining({ ok: true }));
    expect(input().value).toBe("3");
  });

  it("clears its text", async () => {
    bench();
    await act(setFruit("Mango"));
    const result = await act({ ref, action: "clear" }, { ref, action: "expect", args: [""] });
    expect(result).toStrictEqual(expect.objectContaining({ ok: true }));
    expect(input().value).toBe("");
  });

  it("lists its suggestions once open, and narrows them by text", async () => {
    bench();
    await act({ ref, action: "setOpen", args: [true] });
    await settle();
    const all = await read({ within: ref });
    expect(all?.items).toHaveLength(10);
    const narrowed = await read({ within: ref, text: "pe" });
    expect(narrowed?.items).toStrictEqual([{ value: "Peach", label: "Peach" }]);
  });

  it("keeps listing every suggestion after it sets the text, with the text as its query", async () => {
    bench();
    await act(setFruit("pe"), { ref, action: "setOpen", args: [true] });
    await settle();
    const found = await read({ within: ref });
    expect(found?.query).toBe("pe");
    expect(found?.items).toHaveLength(10);
    const shown = screen
      .getAllByRole("option", { hidden: true })
      .filter((option) => !option.hasAttribute("hidden"))
      .map((option) => option.textContent);
    expect(shown).toStrictEqual(["Peach"]);
  });

  it("filters the suggestions for a person typing", async () => {
    bench();
    fireEvent.change(input(), { target: { value: "pi" } });
    await settle();
    const shown = screen
      .getAllByRole("option", { hidden: true })
      .filter((option) => !option.hasAttribute("hidden"))
      .map((option) => option.textContent);
    expect(shown).toStrictEqual(["Pineapple"]);
  });

  it("has no press or select for a suggestion", async () => {
    bench();
    await act({ ref, action: "setOpen", args: [true] });
    const result = await act({ ref, action: "press", args: ["Peach"] });
    expect(result.error?.message).toBe("autocomplete c1 has nothing to press now.");
  });

  it.each<Settings>([{ disabled: true }, { readOnly: true }])(
    "offers no action while %j",
    async (settings) => {
      bench(settings);
      expect(entry()?.actions).toStrictEqual([]);
      const result = await act(setFruit("Mango"));
      expect(result.ok).toBe(false);
      expect(result.error?.message).toContain("takes no setValue now");
      expect(input().value).toBe("");
    },
  );

  it("fails and keeps the text when the app cancels the agent's change", async () => {
    bench({ cancel: true });
    const result = await act(setFruit("Mango"));
    expect(result.ok).toBe(false);
    expect(result.error?.message).toContain("didn't take");
    expect(input().value).toBe("");
  });

  it("waits for a person before the text changes", async () => {
    bench({ confirm: true });
    const unasked = await act(setFruit("Mango"));
    expect(asked).toContain(autocomplete.confirm);
    expect({ ok: unasked.ok, value: input().value }).toStrictEqual({ ok: false, value: "" });
    approve = true;
    const approved = await act(setFruit("Mango"));
    expect(approved).toStrictEqual(expect.objectContaining({ ok: true }));
    expect(input().value).toBe("Mango");
  });
});
