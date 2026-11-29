import { z } from "zod";

import type { Settings } from "@/lab/types";
import { components } from "@/lib/mcp/catalog";
import type { Component } from "@/lib/mcp/catalog";

const componentId = z.string().describe("An id from list_components, such as select.");

const settingKeys = z
  .array(z.string())
  .optional()
  .describe("Setting keys to turn on in the usage code, such as multiple.");

const findComponent = (id: string) => {
  const component = components.find((candidate) => candidate.id === id);
  if (!component) {
    throw new Error(
      `No component "${id}". Ids: ${components.map((candidate) => candidate.id).join(", ")}.`,
    );
  }
  return component;
};

const readSettings = ({ id, settings }: Component, keys: string[] = []): Settings => {
  const unknown = keys.filter((key) => !settings.some((setting) => setting.key === key));
  if (unknown.length) {
    throw new Error(
      settings.length
        ? `Unknown settings: ${unknown.join(", ")}. "${id}" takes: ${settings.map((setting) => setting.key).join(", ")}.`
        : `"${id}" has no experiment, so it takes no settings.`,
    );
  }
  return Object.fromEntries(keys.map((key) => [key, true]));
};

export { componentId, findComponent, readSettings, settingKeys };
