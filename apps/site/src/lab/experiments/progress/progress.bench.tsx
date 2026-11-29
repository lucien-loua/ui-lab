import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Progress,
  ProgressIndicator,
  ProgressLabel,
  ProgressTrack,
  ProgressValue,
} from "@/components/ui/progress";
import type { BenchProps } from "@/lab/types";

const tick = 250;

const ProgressBench = ({ settings, confirm }: BenchProps) => {
  const total = settings.files ? 12 : 100;
  const step = settings.files ? 1 : 10;
  const [value, setValue] = useState(0);
  const [running, setRunning] = useState(false);

  useEffect(() => {
    const timer = running
      ? setInterval(() => {
          setValue((current) => {
            const next = Math.min(total, current + step);
            if (next >= total) {
              setRunning(false);
            }
            return next;
          });
        }, tick)
      : undefined;
    return () => {
      clearInterval(timer);
    };
  }, [running, total, step]);

  const unknown = settings.indeterminate && running;
  return (
    <div className="flex w-72 flex-col gap-4 in-data-sized:w-full">
      <Progress
        value={unknown ? null : value}
        min={0}
        max={total}
        format={settings.files ? { style: "decimal" } : undefined}
        getValueLabel={
          settings.files
            ? (current) => (current === null ? "Counting files" : `${current} of ${total} files`)
            : undefined
        }
      >
        <ProgressLabel>{settings.files ? "Uploading files" : "Exporting video"}</ProgressLabel>
        <ProgressValue />
        <ProgressTrack>
          <ProgressIndicator />
        </ProgressTrack>
      </Progress>
      <div className="flex gap-2">
        <Button
          data-agent-confirm={confirm}
          disabled={running}
          onClick={() => {
            setValue(0);
            setRunning(true);
          }}
        >
          Start export
        </Button>
        <Button
          variant="outline"
          onClick={() => {
            setRunning(false);
            setValue(0);
          }}
        >
          Reset
        </Button>
      </div>
    </div>
  );
};

export { ProgressBench };
