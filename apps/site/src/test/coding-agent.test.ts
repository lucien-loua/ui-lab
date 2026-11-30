import { createCookieStorage } from "@ui-sdk/core";
import { afterEach, describe, expect, it } from "vite-plus/test";
import { createCodingAgent } from "@/lib/site/coding-agent";

const cookie = createCookieStorage("coding-agent");

describe(createCodingAgent, () => {
  afterEach(() => {
    cookie.remove();
  });

  it("starts with the prompt, and keeps the agent a person picked", () => {
    const first = createCodingAgent(undefined);
    expect(first.get().value).toBe("prompt");
    first.set("cursor");
    expect(createCodingAgent(undefined).initialState.value).toBe("cursor");
  });

  it("reads an agent it doesn't know as the prompt", () => {
    cookie.set("emacs");
    expect(createCodingAgent(undefined).get().value).toBe("prompt");
  });
});
