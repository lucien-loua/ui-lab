import { fireEvent, render, screen } from "@testing-library/react";
import { createAgent } from "@ui-sdk/react/agent";
import { createRadioGroupController } from "@ui-sdk/react/radio";
import { act as flush } from "react";
import { describe, expect, it } from "vite-plus/test";
import { radio } from "@/lab/experiments/radio";
import { RadioBench } from "@/lab/experiments/radio/radio.bench";
import { Radio, RadioGroup } from "@/components/ui/radio";
import type { Settings } from "@/lab/types";

let approve = false;
const agent = createAgent({
  allow: (step) => step.confirm === undefined || step.confirm === "" || approve,
});

const group = "Billing period";
const set = async (value: unknown, ref = group) =>
  await agent.act({ steps: [{ ref, action: "setValue", args: [value] }] });

const bench = (settings: Settings = {}, sources: string[] = []) =>
  render(
    <RadioBench
      settings={settings}
      confirm={settings.confirm ? "Changes the billing period" : undefined}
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

const checked = () =>
  screen
    .getAllByRole("radio")
    .filter((item) => item.getAttribute("aria-checked") === "true")
    .map((item) => item.closest("[data-slot=field]")?.querySelector("label")?.textContent);

describe("Radio, as an agent sees it", () => {
  it("is one component with its options", () => {
    bench();
    const entries = agent.snapshot().filter((entry) => entry.offPage !== true);
    expect(entries.map((entry) => [entry.component, entry.label, entry.actions])).toStrictEqual([
      ["radio", group, ["setValue"]],
    ]);
    expect(entries[0].items?.map((item) => item.label)).toStrictEqual([
      "Monthly",
      "Yearly",
      "Lifetime",
    ]);
  });

  it.each(["yearly", "Yearly"])("chooses %s, as the agent", async (value) => {
    const sources: string[] = [];
    bench({}, sources);
    await expect(set(value)).resolves.toStrictEqual(expect.objectContaining({ ok: true }));
    expect(checked()).toStrictEqual(["Yearly"]);
    expect(sources).toStrictEqual(["agent"]);
  });

  it("takes an option's name as the step's ref", async () => {
    bench();
    await expect(set("yearly", "Yearly")).resolves.toStrictEqual(
      expect.objectContaining({ ok: true }),
    );
    expect(checked()).toStrictEqual(["Yearly"]);
  });

  it("refuses an unknown option with the choices", async () => {
    bench();
    const result = await set("Weekly");
    expect(result.error?.message).toContain("Its items: Monthly, Yearly, Lifetime.");
    expect(checked()).toStrictEqual(["Monthly"]);
  });

  it("refuses a disabled option", async () => {
    bench({ disabled: true });
    const refused = await set("Lifetime");
    expect(refused.error?.message).toContain("is disabled now");
    expect(checked()).toStrictEqual(["Monthly"]);
  });

  it.each([[["yearly"]], [""], [null]])("refuses %j and keeps its choice", async (value) => {
    const sources: string[] = [];
    bench({}, sources);
    await expect(set(value)).resolves.toStrictEqual(expect.objectContaining({ ok: false }));
    expect(checked()).toStrictEqual(["Monthly"]);
    expect(sources).toStrictEqual([]);
  });

  it("lets the app's own controller clear it", () => {
    const controller = createRadioGroupController();
    render(
      <RadioGroup aria-label="Range" controller={controller} defaultValue="day">
        <Radio value="day" aria-label="Day" />
      </RadioGroup>,
    );
    flush(() => {
      controller.setValue(null);
    });
    expect(screen.queryAllByRole("radio", { checked: true })).toStrictEqual([]);
  });

  it.each(["groupDisabled", "readOnly"])("takes no action while %s", async (setting) => {
    bench({ [setting]: true });
    const refused = await set("yearly");
    expect(refused.error?.message).toContain("It takes: nothing.");
  });

  it("keeps its choice when the app cancels", async () => {
    bench({ cancel: true });
    await expect(set("yearly")).resolves.toStrictEqual(expect.objectContaining({ ok: false }));
    expect(checked()).toStrictEqual(["Monthly"]);
  });

  it("waits for a person on a marked group", async () => {
    bench({ confirm: true });
    approve = false;
    await expect(set("yearly")).resolves.toStrictEqual(expect.objectContaining({ ok: false }));
    approve = true;
    await expect(set("yearly")).resolves.toStrictEqual(expect.objectContaining({ ok: true }));
  });

  it("a person chooses by pressing a label", () => {
    bench();
    fireEvent.click(screen.getByText("Yearly"));
    expect(checked()).toStrictEqual(["Yearly"]);
  });

  it.each(radio.examples.filter((example) => "steps" in example))(
    "the $label example runs on its own",
    async (example) => {
      bench(example.settings);
      if (!("steps" in example)) {
        return;
      }
      const result = await agent.act({ steps: example.steps });
      expect(result).toStrictEqual(
        expect.objectContaining({ ok: example.label === "Choose by label" }),
      );
    },
  );
});

describe("generated code", () => {
  it("follows the settings", () => {
    expect(radio.code({})).not.toContain("disabled");
    const code = radio.code({
      disabled: true,
      groupDisabled: true,
      readOnly: true,
      confirm: true,
      cancel: true,
    });
    for (const text of ["disabled", "readOnly", "data-agent-confirm", "details.cancel()"]) {
      expect(code).toContain(text);
    }
  });
});
