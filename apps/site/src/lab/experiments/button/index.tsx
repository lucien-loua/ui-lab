import { lazy } from "react";
import type { Experiment } from "@/lab/types";
import { buttonCode } from "@/lab/experiments/button/button.code";

const button: Experiment = {
  id: "button",
  name: "Button",
  confirm: "Publishes the page",
  controls: [
    {
      key: "fails",
      label: "onClick rejects",
      description: "The request fails: the button ends its wait and the app shows the error.",
    },
    {
      key: "unfocusable",
      label: "focusableWhenDisabled off",
      description: "A disabled button leaves the tab order, so nothing explains why.",
    },
  ],
  examples: [
    {
      label: "Press while disabled",
      description: "The title is empty, so the button takes no action.",
      steps: [{ ref: "Publish", action: "press" }],
    },
    {
      label: "Fill, then publish",
      description: "Sets a title, presses Publish, then checks what the app reports.",
      steps: [
        { ref: "Title", action: "setValue", args: ["Launch notes"] },
        { ref: "Publish", action: "press" },
        { ref: "Last action", action: "expect", args: ["Published Launch notes"] },
      ],
    },
    {
      label: "Publish fails",
      description: "The handler rejects: the step fails with its message.",
      settings: { fails: true },
      steps: [
        { ref: "Title", action: "setValue", args: ["Launch notes"] },
        { ref: "Publish", action: "press" },
      ],
    },
    {
      label: "Read the button",
      description: "Lists the buttons with their state.",
      query: { kind: "button" },
    },
  ],
  notes: [
    "Publish is disabled with `focusableWhenDisabled` until the title has text. The agent then sees it with no actions, and a press fails with `has nothing to press now`.",
    "A press waits for the Promise `onClick` returns: the step ends when the request does, and the app's result is already in the read-only field named Last action, which `expect` can check in the same call. A paragraph with the same text would be invisible to the agent.",
    "A handler that rejects fails the step with the error's message, and the button is usable again for the next press.",
    "`onValueChange` doesn't exist on a Button: the app sees an agent press in `onClick`'s second argument, `{ source: \"agent\" }`.",
    'While the press runs, the button swaps its `data-icon="inline-start"` icon for a spinner by itself, so the label, the name and the width stay. A button without that icon shows no spinner.',
  ],
  browserNotes: [
    "While a press runs, the spinner takes the icon's place and the button keeps its width (288 px in the bench) and its focus ring, in light and dark.",
    "A disabled Publish is reached by Tab, shows the focus ring at half opacity and is described by the hint under it. With `focusableWhenDisabled` off, Tab skips it.",
    "A disabled Publish keeps its color and place under the pointer, with the default cursor, in light and dark. A running one shows the progress cursor.",
    "A focused primary button shows a 2 px line of the page color inside its fill, at 17.93:1 against the fill in light and 15.72:1 in dark.",
    "In right to left the icon moves to the end by itself. Text between curly quotes in a result reads mangled there, so the result has none.",
    "At 390 px the bench fits with no horizontal scroll.",
  ],
  code: buttonCode,
  Bench: lazy(async () => {
    const bench = await import("@/lab/experiments/button/button.bench");
    return { default: bench.ButtonBench };
  }),
};

export { button };
