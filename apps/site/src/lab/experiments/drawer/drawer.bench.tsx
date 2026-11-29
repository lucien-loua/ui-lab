import { cn } from "cn";
import { useState } from "react";
import type { BenchProps, Settings } from "@/lab/types";
import { labChrome } from "@/lab/chrome";
import { Result } from "@/lab/result";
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

// The first point is a length that holds the whole form: as a fraction, a short window left the
// lifted footer over the field.
const firstPoint = "19rem" as const;
const snapPoints = [firstPoint, 1];
// A snap point can't be larger than the sheet, so the sheet nearly fills the height.
// Below its largest point the sheet's bottom is off screen, so the footer rises by the
// hidden part. --drawer-progress doesn't inherit: the sheet turns it into --footer-lift.
const snapSize =
  "h-[calc(var(--bench-height,100dvh)-3rem)] data-[side=bottom]:max-h-none [--footer-lift:calc((var(--drawer-progress)-1)*(var(--bench-height,100dvh)-3rem))]";
// The lab confines the drawer to the bench, so its console and panels stay visible.
const backdropEdges =
  "top-[var(--bench-top,0px)] right-[var(--bench-right,0px)] bottom-[var(--bench-bottom,0px)] left-[var(--bench-left,0px)]";
// The viewport sets its inset and overflow inline, so only important classes win. Clipped, a sheet
// that slides in or rests below the bench edge no longer covers the lab's panels.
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
          persistentElements={labChrome}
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
          {/* The drawer covers the window: let presses reach the lab's panels under it. */}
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
