import { Hint } from "@/components/layout/hint";
import { CheckIcon, CopyIcon } from "@phosphor-icons/react";
import { announce } from "@ui-sdk/core";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";

function CopyButton({ text, label }: { text: string; label: string }) {
  const [state, setState] = useState<"idle" | "copied" | "failed">("idle");

  useEffect(() => {
    // A failure stays: it says what to do instead.
    if (state !== "copied") return;
    const timer = setTimeout(() => setState("idle"), 1500);
    return () => clearTimeout(timer);
  }, [state]);

  return (
    <Hint label={state === "copied" ? "Copied" : label} closeOnPress={false}>
      <Button
        variant="ghost"
        aria-label={label}
        onClick={() =>
          navigator.clipboard.writeText(text).then(
            () => {
              setState("copied");
              announce("Copied");
            },
            () => {
              setState("failed");
              announce("Copy failed, select the text");
            },
          )
        }
      >
        {state === "copied" ? <CheckIcon aria-hidden /> : <CopyIcon aria-hidden />}
        <span>
          {state === "copied"
            ? "Copied"
            : state === "failed"
              ? "Copy failed, select the text"
              : "Copy"}
        </span>
      </Button>
    </Hint>
  );
}

export { CopyButton };
