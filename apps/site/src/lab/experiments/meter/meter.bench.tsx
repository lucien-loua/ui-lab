import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Meter, MeterIndicator, MeterLabel, MeterTrack, MeterValue } from "@/components/ui/meter";
import type { BenchProps } from "@/lab/types";

const StorageUsed = ({ settings, confirm }: BenchProps) => {
  const [used, setUsed] = useState(settings.overflow ? 120 : 68);
  return (
    <div className="flex w-72 flex-col gap-4 in-data-sized:w-full">
      <Meter
        value={used}
        min={0}
        max={100}
        format={settings.unit ? { style: "unit", unit: "gigabyte" } : undefined}
        getValueLabel={settings.label ? (value) => `${value} GB used of 100 GB` : undefined}
      >
        <MeterLabel>Storage used</MeterLabel>
        <MeterValue />
        <MeterTrack>
          <MeterIndicator />
        </MeterTrack>
      </Meter>
      <div className="flex gap-2">
        <Button
          data-agent-confirm={confirm}
          onClick={() => {
            setUsed((value) => value + 10);
          }}
        >
          Add 10 GB
        </Button>
        <Button
          variant="outline"
          onClick={() => {
            setUsed((value) => Math.max(0, value - 10));
          }}
        >
          Free 10 GB
        </Button>
      </div>
    </div>
  );
};

const MeterBench = (props: BenchProps) => (
  <StorageUsed key={props.settings.overflow ? "over" : "within"} {...props} />
);

export { MeterBench };
