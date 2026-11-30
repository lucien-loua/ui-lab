import { act as reactAct, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { createAgent } from "@ui-sdk/react/agent";
import { afterEach, beforeAll, describe, expect, it, vi } from "vite-plus/test";
import { AgentDemo, picks } from "@/components/home/agent-demo";
import { experiments } from "@/lab/experiments";
import { switchExperiment } from "@/lab/experiments/switch";
import { wait } from "@/lab/lib/wait";
import type { Example, Experiment } from "@/lab/types";

const agent = createAgent({ allow: () => true });

const settle = async (ms: number) => {
  await reactAct(async () => {
    await wait(ms);
  });
};

const Observer = function Observer() {
  return { disconnect: () => {}, observe: () => {}, unobserve: () => {} };
};

const inTheLab = async ({ Bench }: Experiment, example: Example) => {
  render(<Bench settings={example.settings ?? {}} onChange={() => true} />);
  await settle(100);
  let ok = false;
  if ("steps" in example) {
    const result = await agent.act({ steps: example.steps });
    ({ ok } = result);
  } else {
    const result = await agent.query(example.query);
    ok = !("error" in result);
  }
  cleanup();
  return ok;
};

const calls = () => screen.queryAllByRole("button", { name: /(?:succeeded|failed) in/u }).length;

const send = async (label: string) => {
  const before = calls();
  fireEvent.click(screen.getByRole("button", { name: label }));
  await expect.poll(calls, { timeout: 8000 }).toBe(before + 1);
};

const log = () => screen.getByRole("log", { name: "Conversation" });
const isOn = () =>
  screen.getByRole("switch", { name: "Automatic backups" }).getAttribute("aria-checked");

const cases = experiments.flatMap((experiment) =>
  picks(experiment.examples)
    .filter((example) => Object.values(example.settings ?? {}).some(Boolean))
    .map((example) => ({ id: experiment.id, label: example.label, experiment, example })),
);

describe("the home page's examples", () => {
  beforeAll(() => {
    vi.stubGlobal("IntersectionObserver", Observer);
  });

  afterEach(() => {
    cleanup();
  });

  it.each(cases)(
    "answers like the lab: $id, $label",
    async ({ experiment, example }) => {
      const ok = await inTheLab(experiment, example);
      render(<AgentDemo experiment={experiment} />);
      await send(example.label);
      const name = ok ? /succeeded in/u : /failed in/u;
      expect(screen.getAllByRole("button", { name })).toHaveLength(1);
      expect(log().textContent).toContain("Settings: ");
    },
    15_000,
  );

  it("starts the component again when an example changes its settings", async () => {
    render(<AgentDemo experiment={switchExperiment} />);
    await send("Save, then check");
    expect(isOn()).toBe("true");
    await send("Save fails");
    expect(isOn()).toBe("false");
    expect(screen.getAllByRole("button", { name: /failed in/u })).toHaveLength(1);
    await send("Save, then check");
    expect(isOn()).toBe("true");
  }, 20_000);

  it("drops an example's settings with New chat, even while they apply", async () => {
    render(<AgentDemo experiment={switchExperiment} />);
    fireEvent.click(screen.getByRole("button", { name: "Save fails" }));
    fireEvent.click(screen.getByRole("button", { name: "New chat" }));
    await settle(1500);
    expect(log().querySelectorAll("article")).toHaveLength(0);
    expect(screen.getByRole<HTMLInputElement>("textbox", { name: "Last save" }).value).toBe(
      "Nothing yet",
    );
    await send("Save, then check");
    expect(isOn()).toBe("true");
  }, 15_000);
});
