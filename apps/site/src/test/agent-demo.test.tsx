import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vite-plus/test";
import { AgentDemo } from "@/components/home/agent-demo";
import { select } from "@/lab/experiments/select";

const demo = () => render(<AgentDemo experiment={select} />);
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
});
