import type { Settings } from "@/lab/types";

const progressCode = (settings: Settings) => {
  const total = settings.files ? 12 : 100;
  const step = settings.files ? 1 : 10;
  const wrapper = ['className="flex w-72 flex-col gap-4"', settings.rtl && 'dir="rtl"']
    .filter(Boolean)
    .join(" ");
  const props = [
    `value={${settings.indeterminate ? "running ? null : value" : "value"}}`,
    "min={0}",
    `max={${total}}`,
    settings.files &&
      `\n        getValueLabel={(current) =>\n          current === null ? "Counting files" : \`\${current} of \${total} files\`\n        }`,
  ]
    .filter(Boolean)
    .join("\n        ");

  return `import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Progress,
  ProgressIndicator,
  ProgressLabel,
  ProgressTrack,
  ProgressValue,
} from "@/components/ui/progress";

const total = ${total};

function ExportProgress() {
  const [value, setValue] = useState(0);
  const [running, setRunning] = useState(false);

  useEffect(() => {
    if (!running) return;
    const timer = setInterval(() => {
      setValue((current) => {
        const next = Math.min(total, current + ${step});
        if (next >= total) setRunning(false);
        return next;
      });
    }, 250);
    return () => clearInterval(timer);
  }, [running]);

  return (
    <div ${wrapper}>
      <Progress
        ${props}
      >
        <ProgressLabel>${settings.files ? "Uploading files" : "Exporting video"}</ProgressLabel>
        <ProgressValue />
        <ProgressTrack>
          <ProgressIndicator />
        </ProgressTrack>
      </Progress>
      <div className="flex gap-2">
        <Button${settings.confirm ? '\n          data-agent-confirm="Starts the export"' : ""}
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
}

export { ExportProgress };
`;
};

export { progressCode };
