import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Timeline,
  TimelineConnector,
  TimelineDescription,
  TimelineItem,
  TimelineMarker,
  TimelineTime,
  TimelineTitle,
} from "@/components/ui/timeline";
import type { BenchProps } from "@/lab/types";

const steps = [
  {
    value: "placed",
    title: "Order placed",
    dateTime: "2026-11-01",
    time: "Nov 1",
    description: "We received your order.",
  },
  {
    value: "packed",
    title: "Packed",
    dateTime: "2026-11-02",
    time: "Nov 2",
    description: "Your items are in the box.",
  },
  {
    value: "shipped",
    title: "Shipped",
    dateTime: "2026-11-03",
    time: "Nov 3",
    description: "On its way with the carrier.",
  },
  {
    value: "delivered",
    title: "Delivered",
    dateTime: "2026-11-05",
    time: "Expected Nov 5",
    description: "Left at the door.",
  },
] as const;

const statusOf = (index: number, current: number) => {
  if (index < current) {
    return "complete" as const;
  }
  return index === current ? ("current" as const) : ("upcoming" as const);
};

const TimelineBench = ({ settings, confirm }: BenchProps) => {
  const [current, setCurrent] = useState(1);
  return (
    <div className="flex w-72 flex-col gap-4 in-data-sized:w-full">
      <Timeline aria-label="Order status" loop={settings.loop}>
        {steps.map((step, index) => (
          <TimelineItem
            key={step.value}
            value={step.value}
            status={settings.plain ? undefined : statusOf(index, current)}
          >
            <TimelineMarker />
            <TimelineConnector />
            <TimelineTitle>{step.title}</TimelineTitle>
            <TimelineTime dateTime={step.dateTime}>{step.time}</TimelineTime>
            <TimelineDescription>{step.description}</TimelineDescription>
          </TimelineItem>
        ))}
      </Timeline>
      <div className="flex gap-2">
        <Button
          data-agent-confirm={confirm}
          disabled={current >= steps.length}
          onClick={() => {
            setCurrent((value) => value + 1);
          }}
        >
          Advance order
        </Button>
        <Button
          variant="outline"
          onClick={() => {
            setCurrent(1);
          }}
        >
          Reset
        </Button>
      </div>
    </div>
  );
};

export { TimelineBench, steps };
