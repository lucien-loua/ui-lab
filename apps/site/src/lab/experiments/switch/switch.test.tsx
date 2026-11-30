import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { createAgent } from "@ui-sdk/react/agent";
import { useState } from "react";
import { describe, expect, it, vi } from "vite-plus/test";
import { switchExperiment } from "@/lab/experiments/switch";
import { SwitchBench } from "@/lab/experiments/switch/switch.bench";
import { Switch } from "@/components/ui/switch";
import type { Settings } from "@/lab/types";
import { wait } from "@/lab/lib/wait";

let approve = false;
const agent = createAgent({
  allow: (step) => step.confirm === undefined || step.confirm === "" || approve,
});

const backups = "Automatic backups";
const set = (ref: string, value: unknown) => ({ ref, action: "setChecked", args: [value] });
const act = async (...steps: ReturnType<typeof set>[]) => await agent.act({ steps });

const bench = (settings: Settings = {}, sources: string[] = []) =>
  render(
    <SwitchBench
      settings={settings}
      confirm={settings.confirm ? "Changes automatic backups" : undefined}
      onChange={(details) => {
        sources.push(details.source);
        if (!settings.cancel) {
          return true;
        }
        details.cancel();
        return false;
      }}
    />,
  );

const LockedWhileSaving = ({ onSaveError }: { onSaveError: () => void }) => {
  const [locked, setLocked] = useState(false);
  return (
    <Switch
      aria-label="Sync"
      disabled={locked}
      onSave={async () => {
        setLocked(true);
        await wait(50);
        setLocked(false);
      }}
      onSaveError={onSaveError}
    />
  );
};

const checked = (name = backups) =>
  screen.getByRole("switch", { name }).getAttribute("aria-checked");
const status = () => screen.getByRole<HTMLInputElement>("textbox", { name: "Last save" }).value;

describe("Switch, as an agent sees it", () => {
  it("lists both switches", () => {
    bench();
    const entries = agent.snapshot().filter((entry) => entry.component === "switch");
    expect(entries.map((entry) => [entry.label, entry.actions])).toStrictEqual([
      ["Weekly digest", ["setChecked"]],
      [backups, ["setChecked"]],
    ]);
  });

  it("applies a plain switch at once", async () => {
    const sources: string[] = [];
    bench({}, sources);
    await expect(act(set("Weekly digest", true))).resolves.toStrictEqual(
      expect.objectContaining({ ok: true }),
    );
    expect(checked("Weekly digest")).toBe("true");
    expect(sources).toStrictEqual(["agent"]);
  });

  it("saves an agent's change before it shows, and checks it in the same call", async () => {
    const sources: string[] = [];
    bench({}, sources);
    const result = await agent.act({
      steps: [set(backups, true), { ref: "Last save", action: "expect", args: ["Saved on"] }],
    });
    expect(result).toStrictEqual(expect.objectContaining({ ok: true }));
    expect(checked()).toBe("true");
    expect(sources).toStrictEqual(["agent"]);
  });

  it("keeps the switch off while a person's change saves, and is busy", async () => {
    bench();
    const control = screen.getByRole("switch", { name: backups });
    fireEvent.click(control);
    expect(control.getAttribute("aria-busy")).toBe("true");
    expect(checked()).toBe("false");
    fireEvent.click(control);
    await waitFor(
      () => {
        expect(checked()).toBe("true");
      },
      { timeout: 2000 },
    );
    expect(status()).toBe("Saved on");
    expect(control.getAttribute("aria-busy")).toBe("false");
  });

  it.each(["fails", "cancel"])("stays off when the save is refused (%s)", async (setting) => {
    bench({ [setting]: true });
    const result = await act(set(backups, true));
    expect(result.error?.message).toContain("didn't take");
    expect(checked()).toBe("false");
    expect(status()).toBe("Couldn't save. Try again.");
  });

  it("fails a slow save's step, yet saves afterwards", async () => {
    bench({ slow: true });
    await expect(act(set(backups, true))).resolves.toStrictEqual(
      expect.objectContaining({ ok: false }),
    );
    expect(checked()).toBe("false");
    await waitFor(
      () => {
        expect(checked()).toBe("true");
      },
      { timeout: 3000 },
    );
  });

  it.each(["disabled", "readOnly"])("takes no action while %s", async (setting) => {
    bench({ [setting]: true });
    const refused = await act(set(backups, true));
    expect(refused.error?.message).toContain("It takes: nothing.");
  });

  it("waits for a person on the marked switch only", async () => {
    bench({ confirm: true });
    approve = false;
    await expect(act(set(backups, true))).resolves.toStrictEqual(
      expect.objectContaining({ ok: false }),
    );
    expect(status()).toBe("Nothing yet");
    await expect(act(set("Weekly digest", true))).resolves.toStrictEqual(
      expect.objectContaining({ ok: true }),
    );
    approve = true;
    await expect(act(set(backups, true))).resolves.toStrictEqual(
      expect.objectContaining({ ok: true }),
    );
  });

  it("reports the saved change with its source", async () => {
    const changes = vi.fn<(on: boolean, source: string) => void>();
    render(
      <Switch
        aria-label="Sync"
        onSave={async () => {}}
        onCheckedChange={(on, details) => {
          changes(on, details.source);
        }}
      />,
    );
    await act(set("Sync", true));
    await waitFor(() => {
      expect(changes).toHaveBeenCalledWith(true, "agent");
    });
    expect(changes).toHaveBeenCalledOnce();
  });

  it("shows what was saved even when the app disables it while it saves", async () => {
    const failed = vi.fn<() => void>();
    render(<LockedWhileSaving onSaveError={failed} />);
    fireEvent.click(screen.getByRole("switch", { name: "Sync" }));
    await waitFor(() => {
      expect(checked("Sync")).toBe("true");
    });
    expect(failed).not.toHaveBeenCalled();
  });

  it("asks the app once to show a saved change it cancels", async () => {
    const changes = vi.fn<(on: boolean) => void>();
    const props = {
      "aria-label": "Sync",
      onSave: async () => {
        await wait(10);
      },
      onCheckedChange: (on: boolean, details: { cancel: () => void }) => {
        changes(on);
        details.cancel();
      },
    };
    const { rerender } = render(<Switch {...props} />);
    fireEvent.click(screen.getByRole("switch", { name: "Sync" }));
    await waitFor(() => {
      expect(changes).toHaveBeenCalledOnce();
    });
    rerender(<Switch {...props} className="later" />);
    expect(changes).toHaveBeenCalledOnce();
    expect(checked("Sync")).toBe("false");
  });

  it.each(switchExperiment.examples.filter((example) => "steps" in example))(
    "the $label example runs on its own",
    async (example) => {
      bench(example.settings);
      if (!("steps" in example)) {
        return;
      }
      const result = await agent.act({ steps: example.steps });
      expect(result).toStrictEqual(
        expect.objectContaining({ ok: !["Save fails", "Slow save"].includes(example.label) }),
      );
    },
  );
});

describe("generated code", () => {
  it("follows the settings", () => {
    expect(switchExperiment.code({})).toContain("onSave=");
    const code = switchExperiment.code({
      disabled: true,
      readOnly: true,
      confirm: true,
      cancel: true,
    });
    for (const text of ["disabled", "readOnly", "data-agent-confirm", "Not allowed for agents"]) {
      expect(code).toContain(text);
    }
  });
});
