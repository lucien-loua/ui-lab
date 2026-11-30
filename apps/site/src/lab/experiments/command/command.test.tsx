import { act as reactAct, cleanup, render, screen } from "@testing-library/react";
import { createAgent } from "@ui-sdk/react/agent";
import { afterEach, describe, expect, it } from "vite-plus/test";
import { command } from "@/lab/experiments/command";
import { CommandBench } from "@/lab/experiments/command/command.bench";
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

const ref = "Search commands";
const act = async (...steps: { ref: string; action: string; args?: unknown[] }[]) =>
  await agent.act({ steps });
const run = (value?: unknown) => ({ ref, action: "run", args: value === undefined ? [] : [value] });
const step = (action: string, value: unknown) => ({ ref, action, args: [value] });

const bench = async (settings: Settings = {}, source: string[] = []) => {
  const view = render(
    <CommandBench
      settings={settings}
      confirm={settings.confirm ? command.confirm : undefined}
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
  await reactAct(async () => {
    await wait(30);
  });
  return view;
};

const entry = () => agent.snapshot().find((item) => item.component === "command");
const last = () => screen.getByRole<HTMLInputElement>("textbox", { name: "Last command" }).value;
const commands = () => entry()?.items?.map((item) => item.value);
const shown = () =>
  screen
    .queryAllByRole("option", { hidden: true })
    .filter((option) => !option.hasAttribute("hidden"))
    .map((option) => option.textContent);

describe("Command, as an agent sees it", () => {
  afterEach(() => {
    cleanup();
    approve = false;
    asked.length = 0;
  });

  it("is listed under its input's label, with its query, pages and commands", async () => {
    await bench();
    expect(entry()?.actions).toStrictEqual(["setValue", "setQuery", "setPages", "run"]);
    expect(entry()).toStrictEqual(expect.objectContaining({ query: "", pages: [] }));
    expect(commands()).toStrictEqual(["new-document", "share", "theme", "publish", "delete"]);
  });

  it("runs a command by its value or its label", async () => {
    await bench();
    await act(run("new-document"));
    expect(last()).toBe("new-document");
    await act(run("Share"));
    expect(last()).toBe("share");
  });

  it("runs the highlighted command when given none", async () => {
    await bench();
    await act(step("setValue", "share"), run());
    expect(last()).toBe("share");
  });

  it("filters the page by the query, keywords included, while its items still list everything", async () => {
    await bench();
    await act(step("setQuery", "invite"));
    expect(shown()).toStrictEqual(["Share"]);
    expect(commands()).toStrictEqual(["new-document", "share", "theme", "publish", "delete"]);
    expect(entry()?.query).toBe("invite");
  });

  it("runs a command the query has filtered out", async () => {
    await bench();
    await act(step("setQuery", "share"));
    expect(shown()).toStrictEqual(["Share"]);
    const result = await act(run("new-document"));
    expect(result).toStrictEqual(expect.objectContaining({ ok: true }));
    expect(last()).toBe("new-document");
  });

  it("opens a page, runs a command on it and refuses one from another page", async () => {
    await bench();
    await act(run("theme"));
    expect(entry()?.pages).toStrictEqual(["theme"]);
    expect(commands()).toStrictEqual(["light", "dark", "system", "back"]);
    await act(run("dark"));
    expect(last()).toBe("dark");
    const other = await act(run("new-document"));
    expect(other.error?.message).toContain('"new-document" isn\'t shown');
  });

  it("goes back with the Go back command", async () => {
    await bench();
    await act(run("theme"), run("back"));
    expect(entry()?.pages).toStrictEqual([]);
  });

  it("refuses a disabled command, an unknown one and a number", async () => {
    await bench();
    const disabled = await act(run("delete"));
    expect(disabled.error?.message).toContain('"Delete account"');
    expect(disabled.error?.message).toContain("is disabled now");
    const unknown = await act(run("nope"));
    expect(unknown.error?.message).toContain('"nope" isn\'t shown');
    const number = await act(run(3));
    expect(number.error?.message).toContain("Name one command to run");
    expect(last()).toBe("Nothing yet");
  });

  it("takes a page that isn't there and a highlight that isn't a command", async () => {
    await bench();
    await act(step("setValue", "nope"));
    expect(entry()?.value).toBe("nope");
    await act(step("setPages", ["nope"]));
    expect(entry()?.pages).toStrictEqual(["nope"]);
    expect(commands()).toStrictEqual(["back"]);
  });

  it("takes text as a list of one page", async () => {
    await bench();
    await act(step("setPages", "theme"));
    expect(entry()?.pages).toStrictEqual(["theme"]);
  });

  it.each([3, true])("stays on its page when given %j as pages", async (value) => {
    const source: string[] = [];
    await bench({}, source);
    const result = await act(step("setPages", value));
    expect(result.error?.message).toContain("takes a list");
    expect(commands()).toStrictEqual(["new-document", "share", "theme", "publish", "delete"]);
    expect(source).toStrictEqual([]);
  });

  it("has no press", async () => {
    await bench();
    const result = await act({ ref, action: "press", args: ["Share"] });
    expect(result.error?.message).toContain("has nothing to press now");
  });

  it("reports a slow command as run while it is still running", async () => {
    await bench({ slow: true });
    const result = await act(run("share"));
    expect(result).toStrictEqual(expect.objectContaining({ ok: true }));
    expect(last()).toBe("Sharing…");
    await reactAct(async () => {
      await wait(1400);
    });
    expect(last()).toBe("share");
  });

  it("reaches the app as the agent for its query and pages", async () => {
    const source: string[] = [];
    await bench({}, source);
    await act(step("setQuery", "sha"), step("setPages", ["theme"]));
    expect(source.every((item) => item === "agent")).toBe(true);
    expect(source.length).toBeGreaterThan(0);
  });

  it("fails when the app cancels the agent's query", async () => {
    await bench({ cancel: true });
    const result = await act(step("setQuery", "sha"));
    expect(result.ok).toBe(false);
    expect(entry()?.query).toBe("");
  });

  it("waits for a person before the protected command runs, and only that one", async () => {
    await bench({ confirm: true });
    const unasked = await act(run("publish"));
    expect(asked).toContain(command.confirm);
    expect({ ok: unasked.ok, last: last() }).toStrictEqual({ ok: false, last: "Nothing yet" });
    asked.length = 0;
    await act(run("new-document"));
    expect(asked.filter(Boolean)).toStrictEqual([]);
    approve = true;
    await act(run("publish"));
    expect(last()).toBe("publish");
  });
});
