import { act as reactAct, cleanup, render } from "@testing-library/react";
import { createAgent } from "@ui-sdk/react/agent";
import { afterEach, beforeAll, describe, expect, it, vi } from "vite-plus/test";
import { experiments } from "@/lab/experiments";
import { wait } from "@/lab/lib/wait";
import type { Experiment, Settings } from "@/lab/types";

const agent = createAgent();

const settle = async () => {
  await reactAct(async () => {
    await wait(5);
  });
};

const Observer = function Observer() {
  return { disconnect: () => {}, observe: () => {}, unobserve: () => {} };
};

const mount = ({ Bench }: Experiment, settings: Settings) => {
  const view = render(<Bench settings={settings} onChange={() => true} />);
  return (next: Settings) => {
    view.rerender(<Bench settings={next} onChange={() => true} />);
  };
};

const seen = () =>
  agent
    .snapshot()
    .filter((entry) => entry.offPage !== true)
    .map(({ component, label, value, page, visible, items }) => ({
      component,
      label,
      value,
      page,
      visible,
      items: Array.isArray(items) ? items.map((item) => item.label) : undefined,
    }))
    .toSorted((a, b) => JSON.stringify(a).localeCompare(JSON.stringify(b)));

const cases = experiments.flatMap((experiment) =>
  experiment.controls.map(({ key }) => ({ id: experiment.id, key, experiment })),
);

describe("a bench whose setting turns on while it is shown", () => {
  beforeAll(async () => {
    vi.stubGlobal("IntersectionObserver", Observer);
    const benches = import.meta.glob("/src/lab/experiments/*/*.bench.tsx");
    await Promise.all(Object.values(benches).map(async (load) => await load()));
  });

  afterEach(() => {
    cleanup();
  });

  it.each(cases)("reads the same as one that starts with it: $id, $key", async (item) => {
    mount(item.experiment, { [item.key]: true });
    await settle();
    const fresh = seen();
    cleanup();
    const change = mount(item.experiment, {});
    await settle();
    change({ [item.key]: true });
    await settle();
    expect(seen()).toStrictEqual(fresh);
  });
});
