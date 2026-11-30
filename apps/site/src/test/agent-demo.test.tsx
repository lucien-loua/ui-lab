import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vite-plus/test";
import { AgentDemo } from "@/components/home/agent-demo";
import { Switch, SwitchThumb } from "@/components/ui/switch";
import { select } from "@/lab/experiments/select";
import { wait } from "@/lab/lib/wait";
import type { Experiment } from "@/lab/types";

const demo = () => render(<AgentDemo experiment={select} />);
const switches: Experiment = {
  ...select,
  Bench: () =>
    ["One", "Two"].map((name) => (
      <Switch key={name} aria-label={name}>
        <SwitchThumb />
      </Switch>
    )),
  examples: [
    {
      label: "Turn both on",
      description: "Two steps.",
      steps: ["One", "Two"].map((ref) => ({ ref, action: "setChecked", args: [true] })),
    },
  ],
};

const checked = () =>
  screen.getAllByRole("switch").map((item) => item.getAttribute("aria-checked"));
const log = () => screen.getByRole("log", { name: "Conversation" });
const send = (name: string) => {
  fireEvent.click(screen.getByRole("button", { name }));
};

describe(AgentDemo, () => {
  afterEach(() => {
    cleanup();
  });

  it("starts with an empty conversation and one chip per example", () => {
    demo();
    expect(log().querySelectorAll("article")).toHaveLength(0);
    expect(screen.getByRole("button", { name: "Choose Admin" })).toBeTruthy();
  });

  it("answers a request with the call, its result and a reply", async () => {
    demo();
    send("Choose Admin");
    const call = await screen.findByRole("button", { name: /succeeded/u }, { timeout: 3000 });
    expect(call.getAttribute("aria-label")).toContain('Role.setValue("Admin")');
    expect(log().querySelectorAll("article")).toHaveLength(2);
    expect(log().textContent).toContain("Set Role value to");
  });

  it("shows why a request failed", async () => {
    demo();
    send("Ask for a disabled option");
    await screen.findByRole("button", { name: /failed/u }, { timeout: 3000 });
    expect(log().textContent).toContain("disabled");
  });

  it("clears the conversation with New chat", async () => {
    demo();
    send("Choose Admin");
    await screen.findByRole("button", { name: /succeeded/u }, { timeout: 3000 });
    fireEvent.click(screen.getByRole("button", { name: "New chat" }));
    expect(log().querySelectorAll("article")).toHaveLength(0);
  });

  it("stops the agent with New chat, so it doesn't act on the new component", async () => {
    render(<AgentDemo experiment={switches} />);
    send("Turn both on");
    fireEvent.click(screen.getByRole("button", { name: "New chat" }));
    await act(async () => {
      await wait(900);
    });
    expect(checked()).toStrictEqual(["false", "false"]);
    expect(log().querySelectorAll("article")).toHaveLength(0);
    send("Turn both on");
    await screen.findByRole("button", { name: /succeeded/u }, { timeout: 3000 });
    expect(checked()).toStrictEqual(["true", "true"]);
  });
});
