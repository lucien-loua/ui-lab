import { act as reactAct, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { createAgent } from "@ui-sdk/react/agent";
import { afterEach, describe, expect, it } from "vite-plus/test";
import { avatar } from "@/lab/experiments/avatar";
import { AvatarBench } from "@/lab/experiments/avatar/avatar.bench";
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

const settle = async () => {
  await reactAct(async () => {
    await wait(30);
  });
};

const bench = async (settings: Settings = {}) => {
  render(
    <AvatarBench
      settings={settings}
      confirm={settings.confirm ? avatar.confirm : undefined}
      onChange={() => true}
    />,
  );
  await settle();
};

const avatars = () => agent.snapshot().filter((item) => item.component === "avatar");
const names = () => avatars().map((item) => item.label);
const press = async (ref: string) => await agent.act({ steps: [{ ref, action: "press" }] });
const opened = () => screen.getByRole<HTMLInputElement>("textbox", { name: "Opened" }).value;
const done = { ok: true };

describe("Avatar, as an agent sees it", () => {
  afterEach(() => {
    cleanup();
    approve = false;
    asked.length = 0;
  });

  it("is listed by name, with no action", async () => {
    await bench();
    expect(names().filter(Boolean)).toStrictEqual([
      "Claude",
      "Codex",
      "Cursor",
      "3 more reviewers",
    ]);
    expect(avatars().flatMap((item) => item.actions)).toStrictEqual([]);
    expect(avatars()).toHaveLength(5);
  });

  it("reads the same after its image fails", async () => {
    await bench();
    const before = avatars();
    fireEvent.error(screen.getByAltText("Claude"));
    await settle();
    expect(avatars()).toStrictEqual(before);
  });

  it("has no name without an image or an aria-label", async () => {
    await bench({ unnamed: true });
    expect(names()).not.toContain("Cursor");
  });

  it("can't be pressed", async () => {
    await bench();
    const result = await press("Codex");
    expect(result.error?.message).toContain("nothing to press");
  });

  it("opens a profile through the button that holds it", async () => {
    await bench();
    const result = await press("View profile");
    expect(result).toStrictEqual(expect.objectContaining(done));
    expect(opened()).toBe("Profile");
  });

  it("waits for approval under data-agent-confirm", async () => {
    await bench({ confirm: true });
    const refused = await press("View profile");
    expect(refused.ok).toBe(false);
    expect(asked).toContain(avatar.confirm);
    expect(opened()).toBe("Nothing");
    approve = true;
    const allowed = await press("View profile");
    expect(allowed).toStrictEqual(expect.objectContaining(done));
  });
});
