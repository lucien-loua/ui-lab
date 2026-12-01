import { lazy } from "react";
import type { Experiment } from "@/lab/types";
import { fileInputCode } from "@/lab/experiments/file-input/file-input.code";

const ref = "Documents";
const holds = (value: string) => ({ ref: "Holds", action: "expect", args: [value] });

const fileInput: Experiment = {
  id: "file-input",
  name: "File Input",
  confirm: "Changes your documents",
  controls: [
    { key: "single", label: "multiple={false}", description: "It holds one file." },
    { key: "disabled", label: "disabled", description: "It takes no file and no change." },
    { key: "required", label: "required", description: "The form needs a file." },
  ],
  examples: [
    {
      label: "Remove a file",
      description: "Removes one file by its name.",
      steps: [{ ref, action: "removeFile", args: ["contract.pdf"] }, holds("photo.png")],
    },
    {
      label: "Clear",
      description: "Removes every file.",
      steps: [{ ref, action: "clear" }, holds("No file")],
    },
    {
      label: "Clear one by name",
      description: "Passes a file name to clear.",
      steps: [{ ref, action: "clear", args: ["contract.pdf"] }, holds("No file")],
    },
    {
      label: "Attach by path",
      description: "Tries to attach a file from its path.",
      steps: [{ ref, action: "addFiles", args: [["/etc/passwd"]] }],
    },
    {
      label: "Open the picker",
      description: "Asks for the system's file picker.",
      steps: [{ ref, action: "open", args: ["photo.png"] }],
    },
    {
      label: "Read the files",
      description: "Lists the files by name.",
      query: { within: ref },
    },
  ],
  notes: [
    "An agent sees a `file-input` named by its label and its trigger's text, with `items` (an id as `value`, the file name as `label`), and `setValue`, `addFiles`, `removeFile`, `clear` and `open`. There is no `press` for the trigger.",
    "A step can't attach a file: text, paths and objects are refused, and the error tells the agent to leave the choice to the person. `setValue` with an empty list removes every file.",
    "`removeFile` takes a file's name or its id. With two files of one name it asks for the id.",
    "`clear` ignores its argument: with a file name it still removes every file.",
    "`value` reads as one `{}` per file, so `expect` can't tell which files it holds: `expect` with `[{}, {}]` passes for any two. Check the names in `items`, or in text the app shows.",
    "`open` takes an argument once it holds files, and reads ok whatever the argument is.",
    "A script on the page can pass real `File` objects: `addFiles` checks `accept`, `maxSize` and `maxFiles`, `setValue` checks none of them.",
    "While `disabled`, it offers no action. When the app cancels the agent's change with `details.cancel()`, the step fails.",
    "Under `data-agent-secret` the names read `[redacted]`, and a file is removed by its id only.",
    "Under `data-agent-confirm` on the `FileInputTrigger`, the bridge's `allow` receives `step.confirm` for a removal too.",
  ],
  browserNotes: [
    'The Open the picker example, run from the console, clicked the file input while the "Run" press still counted as a user action. Through WebMCP with no user action the step also reads ok, and the click carries none, so a browser opens no picker. The picker itself was not seen.',
    "The list is one Tab stop after the trigger. Arrow keys move between files, Delete removes the focused one and focus moves on. A file and the trigger show a 3 px ring and a 1 px inner line, which the file lacked and the trigger's dark border replaced.",
    "Files dragged over the zone fill it, and a type it doesn't take turns its edge red, where the dragging edge used to win. These drags were sent by script.",
    '`formatFileSize` follows the browser\'s language, so an English page showed "octets": pass it a locale.',
    "Checked in dark, light, right to left and at 390 px, where nothing scrolls sideways. Remove buttons are 28 px.",
    "Not checked: a real drag from the desktop, paste, touch, a screen reader, a folder or the camera.",
  ],
  code: fileInputCode,
  Bench: lazy(async () => {
    const bench = await import("@/lab/experiments/file-input/file-input.bench");
    return { default: bench.FileInputBench };
  }),
};

export { fileInput };
