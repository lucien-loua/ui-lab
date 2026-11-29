import { components } from "@/lib/mcp/catalog";
import { componentDocument, list, setupDocument } from "@/lib/mcp/documents";
import { defineTool, defineToolWithoutInput } from "@/lib/mcp/framework";
import { componentId, findComponent, readSettings, settingKeys } from "@/lib/mcp/validation";

const listComponents = defineToolWithoutInput({
  name: "list_components",
  title: "List components",
  description: "Lists the lab's components and whether each one has been experimented with.",
  run: () =>
    list(
      components.map(
        ({ id, experiment }) => `${id}: ${experiment ? "experimented" : "wrapper only"}`,
      ),
    ),
});

const getComponent = defineTool({
  name: "get_component",
  title: "Get a component",
  description:
    "Returns a component's source files, packages and ui-sdk docs path. An experimented one also has usage code, verified notes, settings and agent examples.",
  input: { id: componentId, settings: settingKeys },
  run: ({ id, settings }) => {
    const component = findComponent(id);
    return componentDocument(component, readSettings(component, settings));
  },
});

const getSetup = defineToolWithoutInput({
  name: "get_setup",
  title: "Get the setup",
  description: "Returns the requirements, packages, styles and helpers every component relies on.",
  run: setupDocument,
});

export { getComponent, getSetup, listComponents };
