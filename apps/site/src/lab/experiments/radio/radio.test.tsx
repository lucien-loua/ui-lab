import { fireEvent, render, screen } from "@testing-library/react";
import { createAgent } from "@ui-sdk/react/agent";
import { createRadioGroupController } from "@ui-sdk/react/radio";
import { act as flush } from "react";
import { describe, expect, test } from "vite-plus/test";
import { radio } from "@/lab/experiments/radio";
import { RadioBench } from "@/lab/experiments/radio/radio.bench";
import { Radio, RadioGroup } from "@/components/ui/radio";
import type { Settings } from "@/lab/types";

let approve = false;
const agent = createAgent({ allow: (step) => !step.confirm || approve });

const group = "Billing period";
const set = (value: unknown, ref = group) =>
  agent.act({ steps: [{ ref, action: "setValue", args: [value] }] });

function bench(settings: Settings = {}, sources: string[] = []) {
  return render(
    <RadioBench
      settings={settings}
      confirm={settings.confirm ? "Changes the billing period" : undefined}
      onChange={(details) => {
        sources.push(details.source);
        if (!settings.cancel) return true;
        details.cancel();
        return false;
      }}
    />,
  );
}

const checked = () =>
  screen
    .getAllByRole("radio")
    .filter((item) => item.getAttribute("aria-checked") === "true")
    .map((item) => item.closest("[data-slot=field]")?.querySelector("label")?.textContent);

describe("Radio, as an agent sees it", () => {
  test("is one component with its options", () => {
    bench();
    const entries = agent.snapshot().filter((entry) => !entry.offPage);
    expect(entries.map((entry) => [entry.component, entry.label, entry.actions])).toEqual([
      ["radio", group, ["setValue"]],
    ]);
    expect(entries[0].items?.map((item) => item.label)).toEqual(["Monthly", "Yearly", "Lifetime"]);
  });

  test.each(["yearly", "Yearly"])("chooses %s, as the agent", async (value) => {
    const sources: string[] = [];
    bench({}, sources);
    expect((await set(value)).ok).toBe(true);
    expect(checked()).toEqual(["Yearly"]);
    expect(sources).toEqual(["agent"]);
  });

  test("takes an option's name as the step's ref", async () => {
    bench();
    expect((await set("yearly", "Yearly")).ok).toBe(true);
    expect(checked()).toEqual(["Yearly"]);
  });

  test("refuses an unknown option with the choices", async () => {
    bench();
    const result = await set("Weekly");
    expect(result.error?.message).toContain("Its items: Monthly, Yearly, Lifetime.");
    expect(checked()).toEqual(["Monthly"]);
  });

  test("refuses a disabled option", async () => {
    bench({ disabled: true });
    expect((await set("Lifetime")).error?.message).toContain("is disabled now");
    expect(checked()).toEqual(["Monthly"]);
  });

  test.each([[["yearly"]], [""], [null]])("refuses %j and keeps its choice", async (value) => {
    const sources: string[] = [];
    bench({}, sources);
    expect((await set(value)).ok).toBe(false);
    expect(checked()).toEqual(["Monthly"]);
    expect(sources).toEqual([]);
  });

  test("lets the app's own controller clear it", () => {
    const controller = createRadioGroupController();
    render(
      <RadioGroup aria-label="Range" controller={controller} defaultValue="day">
        <Radio value="day" aria-label="Day" />
      </RadioGroup>,
    );
    flush(() => void controller.setValue(null));
    expect(screen.queryAllByRole("radio", { checked: true })).toEqual([]);
  });

  test.each(["groupDisabled", "readOnly"])("takes no action while %s", async (setting) => {
    bench({ [setting]: true });
    expect((await set("yearly")).error?.message).toContain("It takes: nothing.");
  });

  test("keeps its choice when the app cancels", async () => {
    bench({ cancel: true });
    expect((await set("yearly")).ok).toBe(false);
    expect(checked()).toEqual(["Monthly"]);
  });

  test("waits for a person on a marked group", async () => {
    bench({ confirm: true });
    approve = false;
    expect((await set("yearly")).ok).toBe(false);
    approve = true;
    expect((await set("yearly")).ok).toBe(true);
  });

  test("a person chooses by pressing a label", () => {
    bench();
    fireEvent.click(screen.getByText("Yearly"));
    expect(checked()).toEqual(["Yearly"]);
  });

  test.each(radio.examples.filter((example) => "steps" in example))(
    "the $label example runs on its own",
    async (example) => {
      bench(example.settings);
      if (!("steps" in example)) return;
      const result = await agent.act({ steps: example.steps });
      expect(result.ok, result.error?.message).toBe(example.label === "Choose by label");
    },
  );
});

describe("generated code", () => {
  test("follows the settings", () => {
    expect(radio.code({})).not.toContain("disabled");
    const code = radio.code({
      disabled: true,
      groupDisabled: true,
      readOnly: true,
      confirm: true,
      cancel: true,
    });
    for (const text of ["disabled", "readOnly", "data-agent-confirm", "details.cancel()"])
      expect(code).toContain(text);
  });
});
