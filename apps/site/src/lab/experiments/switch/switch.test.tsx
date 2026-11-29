import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { createAgent } from "@ui-sdk/react/agent";
import { describe, expect, test, vi } from "vite-plus/test";
import { switchExperiment } from "@/lab/experiments/switch";
import { SwitchBench } from "@/lab/experiments/switch/switch.bench";
import { Switch } from "@/components/ui/switch";
import type { Settings } from "@/lab/types";

let approve = false;
const agent = createAgent({ allow: (step) => !step.confirm || approve });

const backups = "Automatic backups";
const set = (ref: string, value: unknown) => ({ ref, action: "setChecked", args: [value] });
const act = (...steps: ReturnType<typeof set>[]) => agent.act({ steps });

function bench(settings: Settings = {}, sources: string[] = []) {
  return render(
    <SwitchBench
      settings={settings}
      confirm={settings.confirm ? "Changes automatic backups" : undefined}
      onChange={(details) => {
        sources.push(details.source);
        if (!settings.cancel) return true;
        details.cancel();
        return false;
      }}
    />,
  );
}

const checked = (name = backups) =>
  screen.getByRole("switch", { name }).getAttribute("aria-checked");
const status = () => screen.getByRole<HTMLInputElement>("textbox", { name: "Last save" }).value;

describe("Switch, as an agent sees it", () => {
  test("lists both switches", () => {
    bench();
    const entries = agent.snapshot().filter((entry) => entry.component === "switch");
    expect(entries.map((entry) => [entry.label, entry.actions])).toEqual([
      ["Weekly digest", ["setChecked"]],
      [backups, ["setChecked"]],
    ]);
  });

  test("applies a plain switch at once", async () => {
    const sources: string[] = [];
    bench({}, sources);
    expect((await act(set("Weekly digest", true))).ok).toBe(true);
    expect(checked("Weekly digest")).toBe("true");
    expect(sources).toEqual(["agent"]);
  });

  test("saves an agent's change before it shows, and checks it in the same call", async () => {
    const sources: string[] = [];
    bench({}, sources);
    const result = await agent.act({
      steps: [set(backups, true), { ref: "Last save", action: "expect", args: ["Saved on"] }],
    });
    expect(result.ok, result.error?.message).toBe(true);
    expect(checked()).toBe("true");
    expect(sources).toEqual(["agent"]);
  });

  test("keeps the switch off while a person's change saves, and is busy", async () => {
    bench();
    const control = screen.getByRole("switch", { name: backups });
    fireEvent.click(control);
    expect(control.getAttribute("aria-busy")).toBe("true");
    expect(checked()).toBe("false");
    fireEvent.click(control);
    await waitFor(() => expect(checked()).toBe("true"), { timeout: 2000 });
    expect(status()).toBe("Saved on");
    expect(control.getAttribute("aria-busy")).toBe("false");
  });

  test.each(["fails", "cancel"])("stays off when the save is refused (%s)", async (setting) => {
    bench({ [setting]: true });
    const result = await act(set(backups, true));
    expect(result.error?.message).toContain("didn't take");
    expect(checked()).toBe("false");
    expect(status()).toBe("Couldn't save. Try again.");
  });

  test("fails a slow save's step, yet saves afterwards", async () => {
    bench({ slow: true });
    expect((await act(set(backups, true))).ok).toBe(false);
    expect(checked()).toBe("false");
    await waitFor(() => expect(checked()).toBe("true"), { timeout: 3000 });
  });

  test.each(["disabled", "readOnly"])("takes no action while %s", async (setting) => {
    bench({ [setting]: true });
    expect((await act(set(backups, true))).error?.message).toContain("It takes: nothing.");
  });

  test("waits for a person on the marked switch only", async () => {
    bench({ confirm: true });
    approve = false;
    expect((await act(set(backups, true))).ok).toBe(false);
    expect(status()).toBe("Nothing yet");
    expect((await act(set("Weekly digest", true))).ok).toBe(true);
    approve = true;
    expect((await act(set(backups, true))).ok).toBe(true);
  });

  test("reports the saved change with its source", async () => {
    const changes = vi.fn();
    render(
      <Switch
        aria-label="Sync"
        onSave={async () => {}}
        onCheckedChange={(on, details) => changes(on, details.source)}
      />,
    );
    await act(set("Sync", true));
    await waitFor(() => expect(changes).toHaveBeenCalledWith(true, "agent"));
    expect(changes).toHaveBeenCalledTimes(1);
  });

  test.each(switchExperiment.examples.filter((example) => "steps" in example))(
    "the $label example runs on its own",
    async (example) => {
      bench(example.settings);
      if (!("steps" in example)) return;
      const result = await agent.act({ steps: example.steps });
      expect(result.ok, result.error?.message).toBe(
        !["Save fails", "Slow save"].includes(example.label),
      );
    },
  );
});

describe("generated code", () => {
  test("follows the settings", () => {
    expect(switchExperiment.code({})).toContain("onSave=");
    const code = switchExperiment.code({
      disabled: true,
      readOnly: true,
      confirm: true,
      cancel: true,
    });
    for (const text of ["disabled", "readOnly", "data-agent-confirm", "Not allowed for agents"])
      expect(code).toContain(text);
  });
});
