import { cn } from "cn";
import { useState } from "react";
import type { BenchProps, Settings } from "@/lab/types";
import { labControls } from "@/lab/lib/stays-usable";
import { Result } from "@/lab/experiments/result";
import { Button } from "@/components/ui/button";
import {
  Drawer,
  DrawerBackdrop,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHandle,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { NumberInput, NumberInputControl, NumberInputGroup } from "@/components/ui/number-input";
import { cx } from "@/lib/cx";

const firstPoint = "19rem" as const;
const snapPoints = [firstPoint, 1];
const snapSize =
  "h-[calc(var(--bench-height,100dvh)-3rem)] data-[side=bottom]:max-h-none [--footer-lift:calc((var(--drawer-progress)-1)*(var(--bench-height,100dvh)-3rem))]";
const backdropEdges =
  "top-[var(--bench-top,0px)] right-[var(--bench-right,0px)] bottom-[var(--bench-bottom,0px)] left-[var(--bench-left,0px)]";
const viewportEdges =
  "**:data-[slot=drawer-viewport]:top-[var(--bench-top,0px)]! **:data-[slot=drawer-viewport]:right-[var(--bench-right,0px)]! **:data-[slot=drawer-viewport]:bottom-[calc(var(--bench-bottom,0px)+var(--keyboard-inset,0px))]! **:data-[slot=drawer-viewport]:left-[var(--bench-left,0px)]! **:data-[slot=drawer-viewport]:overflow-hidden!";
const liftedFooter = "translate-y-(--footer-lift)";

const drawerProps = (settings: Settings) => {
  const snaps = settings.snapPoints || settings.modalAbove;
  return {
    side: settings.bottom || snaps ? ("bottom" as const) : ("start" as const),
    snapPoints: snaps ? snapPoints : undefined,
    modalAbove: settings.modalAbove ? firstPoint : undefined,
    modal: settings.nonModal ? false : undefined,
    dismissible: settings.locked ? false : undefined,
  };
};

const DrawerBench = ({ settings, confirm, onChange }: BenchProps) => {
  const [open, setOpen] = useState(false);
  const [price, setPrice] = useState<number | null>(120);
  const [draft, setDraft] = useState(price);
  const props = drawerProps(settings);
  return (
    <div className={cn("flex w-72 flex-col gap-6", viewportEdges)}>
      <Field>
        <FieldLabel>Search</FieldLabel>
        <Input defaultValue="Desk lamps" />
      </Field>
      <div className="flex items-center justify-between gap-4">
        <Result
          label="Price limit"
          value={price === null ? "None" : `$${price}`}
          className="min-w-0 flex-1"
        />
        <Drawer
          {...props}
          open={open}
          persistentElements={labControls}
          onOpenChange={(next, details) => {
            if (!onChange(details)) {
              return;
            }
            if (next) {
              setDraft(price);
            } else if (details.returnValue === "apply") {
              setPrice(draft);
            }
            setOpen(next);
          }}
        >
          <DrawerTrigger data-agent-confirm={confirm}>Filters</DrawerTrigger>
          <DrawerBackdrop className={cx("pointer-events-none", backdropEdges)} />
          <DrawerContent className={props.snapPoints ? snapSize : undefined}>
            {props.snapPoints && <DrawerHandle aria-label="Resize filters" />}
            <DrawerHeader>
              <DrawerTitle>Filters</DrawerTitle>
              <DrawerDescription>Narrow down the lamps you see.</DrawerDescription>
            </DrawerHeader>
            <Field>
              <FieldLabel>Max price</FieldLabel>
              <NumberInput
                min={0}
                step={0.01}
                value={draft}
                onValueChange={(value) => {
                  setDraft(value);
                }}
              >
                <NumberInputGroup>
                  <NumberInputControl className="px-2 text-start" />
                </NumberInputGroup>
              </NumberInput>
            </Field>
            <DrawerFooter
              data-agent-confirm={confirm}
              className={props.snapPoints ? liftedFooter : undefined}
            >
              <DrawerClose render={<Button variant="outline" />}>Cancel</DrawerClose>
              <DrawerClose render={<Button />} value="apply">
                Apply
              </DrawerClose>
            </DrawerFooter>
          </DrawerContent>
        </Drawer>
      </div>
    </div>
  );
};

export { DrawerBench, drawerProps };
