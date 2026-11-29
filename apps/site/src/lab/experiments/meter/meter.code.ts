import type { Settings } from "@/lab/types";

const meterCode = (settings: Settings) => {
  const wrapper = ['className="flex w-72 flex-col gap-4"', settings.rtl && 'dir="rtl"']
    .filter(Boolean)
    .join(" ");
  const props = [
    "value={used}",
    "min={0}",
    "max={100}",
    settings.unit && 'format={{ style: "unit", unit: "gigabyte" }}',
    settings.label && `getValueLabel={(value) => \`\${value} GB used of 100 GB\`}`,
  ]
    .filter(Boolean)
    .join("\n        ");

  return `import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Meter, MeterIndicator, MeterLabel, MeterTrack, MeterValue } from "@/components/ui/meter";

function StorageUsed() {
  const [used, setUsed] = useState(${settings.overflow ? 120 : 68});
  return (
    <div ${wrapper}>
      <Meter
        ${props}
      >
        <MeterLabel>Storage used</MeterLabel>
        <MeterValue />
        <MeterTrack>
          <MeterIndicator />
        </MeterTrack>
      </Meter>
      <div className="flex gap-2">
        <Button${settings.confirm ? '\n          data-agent-confirm="Adds 10 GB"' : ""} onClick={() => setUsed((value) => value + 10)}>
          Add 10 GB
        </Button>
        <Button variant="outline" onClick={() => setUsed((value) => Math.max(0, value - 10))}>
          Free 10 GB
        </Button>
      </div>
    </div>
  );
}

export { StorageUsed };
`;
};

export { meterCode };
