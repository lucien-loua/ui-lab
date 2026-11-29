import { act as reactAct, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { createAgent } from "@ui-sdk/react/agent";
import { afterEach, beforeEach, describe, expect, it, vi } from "vite-plus/test";
import { imageCropper } from "@/lab/experiments/image-cropper";
import { ImageCropperBench } from "@/lab/experiments/image-cropper/image-cropper.bench";
import type { Settings } from "@/lab/types";
import { wait } from "@/lib/wait";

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

const act = async (action: string, ...args: unknown[]) => {
  const result = await agent.act({ steps: [{ ref: "Cover photo", action, args }] });
  await settle();
  return result;
};

const bench = async (settings: Settings = {}, loaded = true) => {
  render(
    <ImageCropperBench
      settings={settings}
      confirm={settings.confirm ? imageCropper.confirm : undefined}
      onChange={(details) => {
        if (!settings.cancel || details.source !== "agent") {
          return true;
        }
        details.cancel();
        return false;
      }}
    />,
  );
  await settle();
  if (loaded) {
    fireEvent.load(screen.getByAltText("Mountains at sunset"));
    await settle();
  }
};

const entry = () => agent.snapshot().find((item) => item.component === "image-cropper");
const crop = () => screen.getByRole<HTMLInputElement>("textbox", { name: "Crop" }).value;
const done = { ok: true };
const nothing = { ok: true, steps: [expect.objectContaining({ result: false })] };
const start = "512 × 336 at 64, 42";

describe("Image Cropper, as an agent sees it", () => {
  // jsdom loads no image: the drawing's size is given to it.
  beforeEach(() => {
    vi.spyOn(HTMLImageElement.prototype, "naturalWidth", "get").mockReturnValue(640);
    vi.spyOn(HTMLImageElement.prototype, "naturalHeight", "get").mockReturnValue(420);
  });

  afterEach(() => {
    vi.restoreAllMocks();
    cleanup();
    approve = false;
    asked.length = 0;
  });

  it("is listed with its crop and its actions", async () => {
    await bench();
    expect(entry()).toStrictEqual(
      expect.objectContaining({
        label: "Cover photo",
        actions: ["setCrop", "rotate", "flip", "setZoom"],
        crop: { x: 64, y: 42, width: 512, height: 336, rotation: 0, flipX: false, flipY: false },
      }),
    );
  });

  it("offers nothing while the image loads", async () => {
    await bench({}, false);
    expect(entry()).toStrictEqual(expect.objectContaining({ actions: [], crop: null }));
  });

  it.each([
    [{ x: 100, y: 80, width: 200, height: 150 }, "200 × 150 at 100, 80"],
    [{ x: 600, y: 400, width: 200, height: 200 }, "200 × 200 at 440, 220"],
    [{ x: 0, y: 0, width: 10, height: 10 }, "160 × 105 at 0, 0"],
  ])("fits %j and reads ok", async (value, read) => {
    await bench();
    const result = await act("setCrop", value);
    expect(result).toStrictEqual(expect.objectContaining(done));
    expect(crop()).toBe(read);
  });

  it.each([{}, { x: 10, y: 10 }, "10,10,100,100", [10, 10, 100, 100], 5])(
    "fails %j and keeps the crop",
    async (value) => {
      await bench();
      const result = await act("setCrop", value);
      expect(result.error?.message).toBe("A crop needs x, y, width and height as numbers.");
      expect(crop()).toBe(start);
    },
  );

  it.each([
    [1, "640 × 420 at 0, 0"],
    [2, "320 × 210 at 160, 105"],
    [99, "160 × 105 at 240, 158"],
  ])("zooms to %j", async (zoom, read) => {
    await bench();
    await act("setZoom", zoom);
    expect(crop()).toBe(read);
  });

  it("does nothing for a zoom in text", async () => {
    await bench();
    const result = await act("setZoom", "3");
    expect(result).toStrictEqual(expect.objectContaining(nothing));
    expect(crop()).toBe(start);
  });

  it("turns, mirrors, and takes any direction", async () => {
    await bench();
    await act("rotate", 7);
    expect(crop()).toContain("270°");
    await act("flip");
    expect(crop()).toContain("mirrored");
    await act("flip", "sideways");
    expect(entry()?.crop).toStrictEqual(expect.objectContaining({ flipY: true }));
  });

  it("offers nothing while disabled", async () => {
    await bench({ disabled: true });
    const result = await act("setZoom", 2);
    expect(result.error?.message).toContain("It takes: nothing");
    expect(crop()).toBe(start);
  });

  it.each([
    ["setCrop", [{ x: 0, y: 0, width: 100, height: 100 }]],
    ["setZoom", [2]],
    ["rotate", []],
    ["flip", []],
  ])("reads ok for a canceled %s, which changes nothing", async (action, args) => {
    await bench({ cancel: true });
    const result = await act(action, ...args);
    expect(result).toStrictEqual(expect.objectContaining(nothing));
    expect(crop()).toBe(start);
  });

  it("waits for approval under data-agent-confirm", async () => {
    await bench({ confirm: true });
    const refused = await act("rotate");
    expect(refused.ok).toBe(false);
    expect(asked).toContain(imageCropper.confirm);
    expect(crop()).toBe(start);
    approve = true;
    const allowed = await act("rotate");
    expect(allowed).toStrictEqual(expect.objectContaining(done));
  });
});
