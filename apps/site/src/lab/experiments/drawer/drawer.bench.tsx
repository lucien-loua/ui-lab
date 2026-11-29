import { useState } from "react";
import type { BenchProps, Settings } from "@/lab/types";
import { labChrome } from "@/lab/chrome";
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

const snapPoints = [0.5, 1];
// A snap point can't be larger than the sheet, so the sheet nearly fills the height.
// Below its largest point the sheet's bottom is off screen, so the footer rises by the
// hidden part. --drawer-progress doesn't inherit: the sheet turns it into --footer-lift.
const snapSize =
  "h-[calc(100dvh-3rem)] data-[side=bottom]:max-h-none [--footer-lift:calc((var(--drawer-progress)-1)*(100dvh-3rem))]";
const liftedFooter = "translate-y-(--footer-lift)";

function drawerProps(settings: Settings) {
  const snaps = settings.snapPoints || settings.modalAbove;
  return {
    side: settings.bottom || snaps ? ("bottom" as const) : ("start" as const),
    snapPoints: snaps ? snapPoints : undefined,
    modalAbove: settings.modalAbove ? 0.5 : undefined,
    modal: settings.nonModal ? false : undefined,
    dismissible: settings.locked ? false : undefined,
  };
}

function DrawerBench({ settings, confirm, onChange }: BenchProps) {
  const [open, setOpen] = useState(false);
  const [price, setPrice] = useState("120");
  const [draft, setDraft] = useState(price);
  const props = drawerProps(settings);
  return (
    <div className="flex w-72 flex-col gap-6">
      <Field>
        <FieldLabel>Search</FieldLabel>
        <Input defaultValue="Desk lamps" />
      </Field>
      <div className="flex items-center justify-between gap-4">
        <p className="flex flex-col text-sm">
          <span className="text-muted-foreground">Max price</span>
          <span className="font-medium">${price}</span>
        </p>
        <Drawer
          {...props}
          open={open}
          persistentElements={labChrome}
          onOpenChange={(next, details) => {
            if (!onChange(details)) return;
            if (next) setDraft(price);
            else if (details.returnValue === "apply") setPrice(draft);
            setOpen(next);
          }}
        >
          <DrawerTrigger data-agent-confirm={confirm}>Filters</DrawerTrigger>
          {/* The drawer covers the window: let presses reach the lab's panels under it. */}
          <DrawerBackdrop className="pointer-events-none" />
          <DrawerContent className={props.snapPoints ? snapSize : undefined}>
            {props.snapPoints && <DrawerHandle aria-label="Resize filters" />}
            <DrawerHeader>
              <DrawerTitle>Filters</DrawerTitle>
              <DrawerDescription>Narrow down the lamps you see.</DrawerDescription>
            </DrawerHeader>
            <Field>
              <FieldLabel>Max price</FieldLabel>
              <Input inputMode="numeric" value={draft} onValueChange={(value) => setDraft(value)} />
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
}

export { DrawerBench, drawerProps };
