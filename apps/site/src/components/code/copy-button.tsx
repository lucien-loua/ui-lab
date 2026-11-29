import { Hint } from "@/components/layout/hint";
import { CheckIcon, CopyIcon } from "@phosphor-icons/react";
import { announce } from "@ui-sdk/core";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";

const captions = Object.freeze({
  idle: "Copy",
  copied: "Copied",
  failed: "Copy failed, select the text",
});

const CopyButton = ({ text, label }: { text: string; label: string }) => {
  const [state, setState] = useState<"idle" | "copied" | "failed">("idle");

  useEffect(() => {
    // A failure stays: it says what to do instead.
    const timer =
      state === "copied"
        ? setTimeout(() => {
            setState("idle");
          }, 1500)
        : undefined;
    return () => {
      clearTimeout(timer);
    };
  }, [state]);

  return (
    <Hint label={state === "copied" ? "Copied" : label} closeOnPress={false}>
      <Button
        variant="ghost"
        aria-label={label}
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(text);
          } catch {
            setState("failed");
            announce("Copy failed, select the text");
            return;
          }
          setState("copied");
          announce("Copied");
        }}
      >
        {state === "copied" ? <CheckIcon aria-hidden /> : <CopyIcon aria-hidden />}
        <span>{captions[state]}</span>
      </Button>
    </Hint>
  );
};

export { CopyButton };
