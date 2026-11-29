import { cleanup, render } from "@testing-library/react";
import { createAgent } from "@ui-sdk/react/agent";
import { afterEach, describe, expect, it } from "vite-plus/test";
import { listbox } from "@/lab/experiments/listbox";
import { ListboxBench } from "@/lab/experiments/listbox/listbox.bench";
import type { Settings } from "@/lab/types";

let approve = false;
const asked: (string | undefined)[] = [];
const agent = createAgent({
  allow: (step) => {
    asked.push(step.confirm);
    return step.confirm === undefined || step.confirm === "" || approve;
  },
});

const ref = "Email me about";
const act = async (...steps: { ref: string; action: string; args?: unknown[] }[]) =>
  await agent.act({ steps });
const setTopic = (value: unknown) => ({ ref, action: "setValue", args: [value] });

const bench = (settings: Settings = {}, source: string[] = []) =>
  render(
    <ListboxBench
      settings={settings}
      confirm={settings.confirm ? listbox.confirm : undefined}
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

const entry = () => agent.snapshot().find((item) => item.component === "listbox");
const selected = () =>
  [...document.querySelectorAll("[role=option][aria-selected=true]")].map(
    (option) => option.textContent,
  );

describe("Listbox, as an agent sees it", () => {
  afterEach(() => {
    cleanup();
    approve = false;
    asked.length = 0;
  });

  it("is listed once, under its label, with its topics already in view", () => {
    bench();
    const entries = agent.snapshot().filter((item) => item.offPage !== true);
    expect(entries.map((item) => item.label)).toStrictEqual([ref]);
    expect(entry()?.actions).toStrictEqual(["setValue", "clear", "selectAll"]);
    expect(entry()?.value).toBe("mentions");
    expect(entry()?.items?.map((item) => item.label)).toStrictEqual([
      "Comments",
      "Mentions",
      "Reactions",
      "New sign-ins",
      "Billing",
    ]);
  });

  it("selects a topic by its label, as the agent", async () => {
    const source: string[] = [];
    bench({}, source);
    const result = await act(setTopic("Reactions"));
    expect(result).toStrictEqual(expect.objectContaining({ ok: true }));
    expect(entry()?.value).toBe("reactions");
    expect(selected()).toStrictEqual(["Reactions"]);
    expect(source).toStrictEqual(["agent"]);
  });

  it.each(["Newsletter", 3])(
    "fails for %j, which isn't a topic, and lists the topics",
    async (value) => {
      bench();
      const result = await act(setTopic(value));
      expect(result.ok).toBe(false);
      expect(result.error?.message).toContain("Its items: Comments, Mentions, Reactions");
      expect(selected()).toStrictEqual(["Mentions"]);
    },
  );

  it("fails for a disabled topic", async () => {
    bench();
    const result = await act(setTopic("Billing"));
    expect(result.ok).toBe(false);
    expect(result.error?.message).toContain('"Billing" in Email me about');
    expect(selected()).toStrictEqual(["Mentions"]);
  });

  it("empties a single listbox with null or clear, though a person can't unselect it", async () => {
    bench();
    await act(setTopic(null));
    expect(selected()).toStrictEqual([]);
    await act(setTopic("Comments"));
    expect(selected()).toStrictEqual(["Comments"]);
    await act({ ref, action: "clear" });
    expect(selected()).toStrictEqual([]);
  });

  it("takes a list in a single listbox, and the snapshot then shows the list", async () => {
    bench();
    const result = await act(setTopic(["Comments"]));
    expect(result).toStrictEqual(expect.objectContaining({ ok: true }));
    expect(entry()?.value).toStrictEqual(["comments"]);
    expect(selected()).toStrictEqual(["Comments"]);
  });

  it("selects a list of labels when multiple, and a single label as a list", async () => {
    bench({ multiple: true });
    await act(setTopic(["Comments", "Reactions"]));
    expect(selected()).toStrictEqual(["Comments", "Reactions"]);
    await act(setTopic("Comments"));
    expect(entry()?.value).toStrictEqual(["comments"]);
    await act(setTopic([]));
    expect(selected()).toStrictEqual([]);
  });

  it("changes nothing when a list holds a topic that isn't one, or a disabled one", async () => {
    bench({ multiple: true });
    const unknown = await act(setTopic(["Comments", "Newsletter"]));
    expect(unknown.ok).toBe(false);
    const disabled = await act(setTopic(["Comments", "Billing"]));
    expect(disabled.ok).toBe(false);
    expect(selected()).toStrictEqual(["Mentions"]);
  });

  it("selects every topic that isn't disabled with selectAll", async () => {
    bench({ multiple: true });
    const result = await act({ ref, action: "selectAll" });
    expect(result).toStrictEqual(expect.objectContaining({ ok: true }));
    expect(selected()).toStrictEqual(["Comments", "Mentions", "Reactions", "New sign-ins"]);
  });

  it("has no press for a topic", async () => {
    bench();
    const result = await act({ ref, action: "press", args: ["Comments"] });
    expect(result.error?.message).toBe("listbox c1 has nothing to press now.");
  });

  it("still sets a topic with manual activation", async () => {
    bench({ manual: true });
    const result = await act(setTopic("Comments"));
    expect(result).toStrictEqual(expect.objectContaining({ ok: true }));
    expect(selected()).toStrictEqual(["Comments"]);
  });

  it.each<Settings>([{ disabled: true }, { readOnly: true }])(
    "offers no action while %j",
    async (settings) => {
      bench(settings);
      expect(entry()?.actions).toStrictEqual([]);
      const result = await act(setTopic("Comments"));
      expect(result.ok).toBe(false);
      expect(result.error?.message).toContain("takes no setValue now");
      expect(selected()).toStrictEqual(["Mentions"]);
    },
  );

  it("fails and keeps the selection when the app cancels the agent's change", async () => {
    bench({ cancel: true });
    const result = await act(setTopic("Comments"));
    expect(result.ok).toBe(false);
    expect(result.error?.message).toContain("didn't take");
    expect(selected()).toStrictEqual(["Mentions"]);
  });

  it("waits for a person before the selection changes", async () => {
    bench({ confirm: true });
    const unasked = await act(setTopic("Comments"));
    expect(asked).toContain(listbox.confirm);
    expect({ ok: unasked.ok, selected: selected() }).toStrictEqual({
      ok: false,
      selected: ["Mentions"],
    });
    approve = true;
    const approved = await act(setTopic("Comments"));
    expect(approved).toStrictEqual(expect.objectContaining({ ok: true }));
    expect(selected()).toStrictEqual(["Comments"]);
  });
});
