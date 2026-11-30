import { describe, expect, it } from "vite-plus/test";
import { describeAct, describeCall, describeQuery } from "@/components/home/agent-chat/describe";

const act = (extra: object) => ({ ok: true, appeared: [], values: {}, steps: [], ...extra });

describe(describeCall, () => {
  it("writes each step as a call on its component", () => {
    expect(
      describeCall({
        label: "Choose",
        description: "",
        steps: [
          { ref: "Role", action: "setValue", args: ["Admin"] },
          { ref: "Role", action: "open" },
        ],
      }),
    ).toBe('Role.setValue("Admin") → Role.open()');
  });

  it("writes a query with its input", () => {
    expect(describeCall({ label: "Read", description: "", query: { kind: "select" } })).toBe(
      'query({"kind":"select"})',
    );
  });
});

describe(describeAct, () => {
  it("says what changed", () => {
    expect(
      describeAct(
        act({
          steps: [
            {
              step: 0,
              ref: "c1",
              changes: [{ component: "select", label: "Role", key: "value", value: "Admin" }],
            },
          ],
        }),
      ),
    ).toBe('Set Role value to "Admin".');
  });

  it("names the components left open when nothing changed", () => {
    expect(
      describeAct(act({ open: [{ ref: "c1", component: "select", label: "Role", actions: [] }] })),
    ).toBe("Opened Role.");
  });

  it("says done when there is nothing to report", () => {
    expect(describeAct(act({}))).toBe("Done.");
  });

  it("passes the bridge's refusal on", () => {
    expect(
      describeAct(act({ ok: false, error: { step: 0, message: "No option “Guest” in Role." } })),
    ).toBe("That didn’t work. No option “Guest” in Role.");
  });
});

describe(describeQuery, () => {
  it("counts and names what it found", () => {
    expect(
      describeQuery([
        { ref: "c1", component: "select", label: "Role", actions: [] },
        { ref: "c2", component: "input", actions: [] },
      ]),
    ).toBe("Found 2 components: Role, input.");
  });

  it("uses the singular for one", () => {
    expect(describeQuery([{ ref: "c1", component: "select", label: "Role", actions: [] }])).toBe(
      "Found 1 component: Role.",
    );
  });

  it("passes on why nothing matched", () => {
    expect(describeQuery({ error: "No component “x”." })).toBe(
      "Nothing matched. No component “x”.",
    );
  });
});
