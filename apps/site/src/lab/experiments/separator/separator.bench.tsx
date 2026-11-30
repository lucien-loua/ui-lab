import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { cn } from "cn";
import { Result } from "@/lab/experiments/result";
import type { BenchProps } from "@/lab/types";

const SeparatorBench = ({ settings, confirm }: BenchProps) => {
  const [deleted, setDeleted] = useState("Nothing");
  const group = (name: string) => (
    <div
      {...(settings.unnamed ? {} : { role: "group", "aria-label": name })}
      className="flex flex-col items-start gap-2"
    >
      <p className="text-sm">{name}</p>
      <Button
        variant="outline"
        data-agent-confirm={name === "Account" ? confirm : undefined}
        onClick={() => {
          setDeleted(name);
        }}
      >
        Delete
      </Button>
    </div>
  );
  return (
    <div className="flex w-72 flex-col gap-4 in-data-sized:w-full">
      <div className={cn("flex gap-4", settings.vertical ? "flex-row" : "flex-col")}>
        {group("Draft")}
        <Separator
          orientation={settings.vertical ? "vertical" : "horizontal"}
          decorative={settings.decorative}
        />
        {group("Account")}
      </div>
      <Result label="Deleted" value={deleted} />
    </div>
  );
};

export { SeparatorBench };
