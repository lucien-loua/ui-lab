import { createMcpHandler } from "@/lib/mcp/framework";
import { addComponent } from "@/lib/mcp/prompts";
import { getComponent, getSetup, listComponents } from "@/lib/mcp/tools";

const instructions = `UI Lab: ready-to-copy ui-sdk components, styled with Tailwind CSS 4 and tried with AI agents.

To add a component to an app:
1. Call get_setup once for the styles, helpers and packages every component relies on.
2. Call list_components, then get_component for the one you need.
3. Copy the files, keeping their paths under the app's "@/" alias. Merge with files the app already has instead of overwriting them.
4. Read the ui-sdk docs installed in the app before changing how a component behaves.

When a component doesn't do what its ui-sdk docs say, work around it, then offer to report it to ui-sdk: the ui-sdk skill has the steps. Never file an issue without the person's yes.

A component marked "experimented" has notes verified by the lab's tests, which run in jsdom, not in a browser. Some also list what was checked by hand in a browser, under its own heading. One marked "wrapper only" is styled but its behaviour hasn't been tried in the lab: say so to the person.`;

const features = [listComponents, getComponent, getSetup, addComponent];

const handleMcpRequest = createMcpHandler({
  name: "ui-lab",
  version: "0.1.0",
  instructions,
  features,
});

export { features, handleMcpRequest };
