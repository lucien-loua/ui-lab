import type { Experiment } from "@/lab/types";
import { CommandBench } from "@/lab/experiments/command/command.bench";
import { commandCode } from "@/lab/experiments/command/command.code";

const ref = "Search commands";
const run = (command: string) => ({ ref, action: "run", args: [command] });
const expectLast = (value: string) => ({ ref: "Last command", action: "expect", args: [value] });

const command: Experiment = {
  id: "command",
  name: "Command",
  confirm: "Publishes the site",
  controls: [
    {
      key: "autoHighlight",
      label: "autoHighlight",
      description: "The best match is highlighted, so Enter runs it.",
    },
    {
      key: "slow",
      label: "async onAction",
      description: "Share runs for 1.2 seconds.",
    },
  ],
  examples: [
    {
      label: "Run New document",
      description: "Runs a command by its value.",
      steps: [run("new-document"), expectLast("new-document")],
    },
    {
      label: "Search, then run",
      description: "Types a keyword, then runs the highlighted command.",
      steps: [
        { ref, action: "setQuery", args: ["invite"] },
        { ref, action: "run" },
      ],
    },
    {
      label: "Open the theme page",
      description: "Runs Change theme, then picks Dark.",
      steps: [run("theme"), run("dark"), expectLast("dark")],
    },
    {
      label: "A command on another page",
      description: "Asks for Dark from the first page. The run ends failed.",
      steps: [run("dark")],
    },
    {
      label: "A disabled command",
      description: "Asks for Delete account. The run ends failed.",
      steps: [run("delete")],
    },
    {
      label: "Publish",
      description: "Runs the command that data-agent-confirm protects, when it is on.",
      steps: [run("publish")],
    },
    {
      label: "Read the commands",
      description: "Lists the commands of the current page.",
      query: { within: ref },
    },
    {
      label: "Find a command",
      description: "Keeps the commands that match a text.",
      query: { within: ref, text: "theme" },
    },
  ],
  notes: [
    "An agent sees a `command` named by its input's label, with `setValue`, `setQuery`, `setPages` and `run`, its `query`, its `pages` and the commands of the current page as `items`. There is no `press`.",
    "`run` takes a command's value or label, or nothing for the highlighted one. It refuses a disabled command with `is disabled now`, a number with `Name one command to run`, and a command of another page with `isn't shown ... Set the query or page that shows it`.",
    "`setQuery` filters what a person sees, keywords included, while `items` still lists every command of the page. `run` also runs a command the query hides, despite the message above: don't count on a query to narrow what an agent can do.",
    "A command with a `page` opens it when run: `items` become that page's commands, and `back` returns with `controller.pop()`.",
    "`setValue` moves the highlight and takes a value that isn't a command. `setPages` takes a page that doesn't exist, which leaves only `Go back`.",
    "Left alone, ui-sdk's `setPages` hands the app text or a number as it is (vercel-labs/ui#1601). This `Command` cancels an agent's change that isn't a list of texts: the step fails with `didn't take` and the page stays.",
    "With an async `onAction`, `run` reports success while the command is still running: read the app's result afterwards.",
    "`setQuery` and `setPages` reach the app as the agent, and when the app cancels the query with `details.cancel()` the step fails. `onAction` has nothing to cancel.",
    "`data-agent-confirm` goes on the `CommandItem` that needs a person: running or highlighting it asks the bridge's `allow` with `step.confirm`, and the other commands ask nothing.",
  ],
  browserNotes: [
    "In Chrome, the items are 32 px high. Two presses of ArrowDown highlight `Change theme…`, Enter opens the theme page, and Escape goes back to the first page.",
    'With `share` typed, only Share is visible, and `run("new-document")` still ends with `1/1 steps` and runs it.',
    "`setPages` with `3` ends with `0/1 steps` and the palette stays. Before this `Command` canceled it, the step ended with `1/1 steps` and the lab's whole page was gone.",
    "In right to left the text aligns right. At 390 px the palette stays 320 px wide and nothing scrolls sideways.",
    "The highlighted item is told apart by its fill alone, `oklch(0.269)` on `oklch(0.205)`, a low contrast the input's focus ring doesn't replace.",
    "Not checked: the light theme, a touch screen, and a list long enough to scroll.",
  ],
  code: commandCode,
  Bench: CommandBench,
};

export { command };
