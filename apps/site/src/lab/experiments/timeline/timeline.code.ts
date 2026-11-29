import type { Settings } from "@/lab/types";

const timelineCode = (settings: Settings) => {
  const root = ['aria-label="Order status"', settings.loop && "loop"].filter(Boolean);
  const wrapper = ['className="flex w-72 flex-col gap-4"', settings.rtl && 'dir="rtl"']
    .filter(Boolean)
    .join(" ");

  return `import { useState } from "react";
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

const steps = [
  { value: "placed", title: "Order placed", dateTime: "2026-11-01", time: "Nov 1", description: "We received your order." },
  { value: "packed", title: "Packed", dateTime: "2026-11-02", time: "Nov 2", description: "Your items are in the box." },
  { value: "shipped", title: "Shipped", dateTime: "2026-11-03", time: "Nov 3", description: "On its way with the carrier." },
  { value: "delivered", title: "Delivered", dateTime: "2026-11-05", time: "Expected Nov 5", description: "Left at the door." },
];

function OrderStatus() {
  const [current, setCurrent] = useState(1);
  return (
    <div ${wrapper}>
      <Timeline ${root.join(" ")}>
        {steps.map((step, index) => (
          <TimelineItem
            key={step.value}
            value={step.value}${settings.plain ? "" : '\n            status={index < current ? "complete" : index === current ? "current" : "upcoming"}'}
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
        <Button${settings.confirm ? '\n          data-agent-confirm="Advances the order"' : ""}
          disabled={current >= steps.length}
          onClick={() => setCurrent((value) => value + 1)}
        >
          Advance order
        </Button>
        <Button variant="outline" onClick={() => setCurrent(1)}>
          Reset
        </Button>
      </div>
    </div>
  );
}

export { OrderStatus };
`;
};

export { timelineCode };
