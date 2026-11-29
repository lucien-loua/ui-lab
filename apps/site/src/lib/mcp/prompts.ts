import { completable } from "@modelcontextprotocol/sdk/server/completable.js";
import { z } from "zod";

import { components } from "@/lib/mcp/catalog";
import { definePrompt } from "@/lib/mcp/framework";
import { componentId, findComponent, readSettings } from "@/lib/mcp/validation";

const addComponent = definePrompt({
  name: "add_component",
  title: "Add a component",
  description: "Adds one of the lab's components to the app you are working in, then checks it.",
  args: {
    id: completable(componentId, (typed) =>
      components.map((component) => component.id).filter((id) => id.startsWith(typed)),
    ),
    settings: z
      .string()
      .optional()
      .describe("Setting keys separated by commas, such as multiple,confirm."),
  },
  run: ({ id, settings }) => {
    const component = findComponent(id);
    const keys =
      settings
        ?.split(",")
        .map((key) => key.trim())
        .filter(Boolean) ?? [];
    readSettings(component, keys);
    const call = JSON.stringify({ id, ...(keys.length && { settings: keys }) });
    return `Add the "${id}" component from UI Lab to this app.

1. Look at how the app is set up: bundler, Tailwind, path aliases, global stylesheet and any component of the same name.
2. Call get_setup and apply what the app is missing.
3. Call get_component with ${call}, then add its packages and files. Ask before overwriting a file or changing the app's tokens.
4. ${component.experiment ? "Render it from the usage code, adapted to the app's data." : "Tell me the lab hasn't tried this component, then write its usage from the ui-sdk docs installed in the app."}
5. Run the app's type check, tests and build. Check the component in a browser if you can.
6. Report what you changed and what you couldn't verify.`;
  },
});

export { addComponent };
