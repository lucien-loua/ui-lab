import type { Experiment } from "@/lab/types";
import { ImageCropperBench } from "@/lab/experiments/image-cropper/image-cropper.bench";
import { imageCropperCode } from "@/lab/experiments/image-cropper/image-cropper.code";

const ref = "Cover photo";
const step = (action: string, ...args: unknown[]) => ({ ref, action, args });
const crop = (value: string) => ({ ref: "Crop", action: "expect", args: [value] });

const imageCropper: Experiment = {
  id: "image-cropper",
  name: "Image Cropper",
  confirm: "Changes the crop",
  controls: [
    { key: "square", label: "aspectRatio={1}", description: "The crop stays square." },
    { key: "frame", label: 'mode="frame"', description: "The image moves under a fixed frame." },
    { key: "disabled", label: "disabled", description: "Nothing can change." },
  ],
  examples: [
    {
      label: "Crop an area",
      description: "Sets the crop in image pixels.",
      steps: [
        step("setCrop", { x: 100, y: 80, width: 200, height: 150 }),
        crop("200 × 150 at 100, 80"),
      ],
    },
    {
      label: "Past the edges",
      description: "Asks for a crop that sticks out of the image.",
      steps: [step("setCrop", { x: 600, y: 400, width: 200, height: 200 })],
    },
    {
      label: "Whole image",
      description: "Zooms out, which shows the image's size.",
      steps: [step("setZoom", 1), crop("640 × 420 at 0, 0")],
    },
    {
      label: "Turn and mirror",
      description: "Rotates a quarter, then flips.",
      steps: [step("rotate"), step("flip")],
    },
    {
      label: "Half a crop",
      description: "Sends only where the crop starts.",
      steps: [step("setCrop", { x: 10, y: 10 })],
    },
    {
      label: "Disabled",
      description: "Zooms a disabled cropper.",
      settings: { disabled: true },
      steps: [step("setZoom", 2)],
    },
  ],
  notes: [
    "An agent sees an `image-cropper` named by its `aria-label`, with its `crop` in image pixels (`x`, `y`, `width`, `height`, `rotation`, `flipX`, `flipY`), and `setCrop`, `setZoom`, `rotate` and `flip`. It isn't told the image's size: `setZoom` with 1 gives the largest crop.",
    "While the image loads, and while `disabled`, it offers no action. The `ImageCropperZoom`, `ImageCropperRotate` and `ImageCropperFlip` are not listed on their own.",
    "`setCrop` outside the image, or smaller than `maxZoom` allows, is fitted and reads ok: read the `crop` back. `setZoom` past 1 or `maxZoom` is fitted too, and text instead of a number reads ok with `result: false`.",
    'Left alone, ui-sdk turns an incomplete crop, text or a list into `NaN`, reads ok, and keeps it. This `ImageCropper` throws for an agent\'s change, and the step fails with "A crop needs x, y, width and height as numbers."',
    '`rotate` takes any number, and `flip` with a word other than `"horizontal"` flips vertically.',
    "A change the app cancels reads ok with `result: false`: check the crop after it. `expect` reads `null`.",
    "Under `data-agent-confirm` on the `ImageCropper`, the bridge's `allow` receives `step.confirm`. Under `data-agent-secret` the crop reads `[redacted]`.",
  ],
  browserNotes: [
    "Dragging near a corner handle resized the crop. Arrows move the focused selection, and a focused handle resizes with them. Selection and handles show a 3 px ring.",
    "A corner handle is 12 px with a 24 px hit area, centred on its corner: ui-sdk places its top left there until `translate` moves it. Disabled, the handles are hidden and the zoom dims.",
    "In frame mode the handles don't show and the crop starts as the whole image.",
    "The six examples matched the tests, and two with cancel.",
    "Checked in dark, light, right to left and at 390 px, where nothing scrolls sideways. Not checked: a pinch, the wheel, touch, a screen reader, a photo loaded from a file, and a round shape.",
  ],
  code: imageCropperCode,
  Bench: ImageCropperBench,
};

export { imageCropper };
