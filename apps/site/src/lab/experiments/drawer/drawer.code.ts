import type { Settings } from "@/lab/types";

const drawerCode = (settings: Settings) => {
  const snaps = settings.snapPoints || settings.modalAbove;
  const root = [
    settings.bottom || snaps ? 'side="bottom"' : 'side="start"',
    snaps && 'snapPoints={["19rem", 1]}',
    settings.modalAbove && 'modalAbove="19rem"',
    settings.nonModal && "modal={false}",
    settings.locked && "dismissible={false}",
    "open={open}",
    "onOpenChange={(next, details) => {",
    ...(settings.cancel ? ['  if (details.source === "agent") return details.cancel();'] : []),
    "  if (next) setDraft(price);",
    '  else if (details.returnValue === "apply") setPrice(draft);',
    "  setOpen(next);",
    "}}",
  ].filter(Boolean);
  const mark = settings.confirm ? ' data-agent-confirm="Opens, moves or closes the drawer"' : "";
  const wrapper = [
    'className="flex items-center justify-between gap-4"',
    settings.rtl && 'dir="rtl"',
    settings.secret && "data-agent-secret",
  ]
    .filter(Boolean)
    .join(" ");

  return `import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Drawer,
  DrawerBackdrop,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,${snaps ? "\n  DrawerHandle," : ""}
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { NumberInput, NumberInputControl, NumberInputGroup } from "@/components/ui/number-input";

function PriceFilter() {
  const [open, setOpen] = useState(false);
  const [price, setPrice] = useState<number | null>(120);
  const [draft, setDraft] = useState(price);
  return (
    <div ${wrapper}>
      <Field>
        <FieldLabel>Price limit</FieldLabel>
        <Input readOnly value={price === null ? "None" : \`$\${price}\`} />
      </Field>
      <Drawer
${root.map((line) => `        ${line}`).join("\n")}
      >
        <DrawerTrigger${mark}>Filters</DrawerTrigger>
        <DrawerBackdrop />
        <DrawerContent${snaps ? ' className="h-[calc(100dvh-3rem)] max-h-none [--footer-lift:calc((var(--drawer-progress)-1)*(100dvh-3rem))]"' : ""}>${snaps ? '\n          <DrawerHandle aria-label="Resize filters" />' : ""}
          <DrawerHeader>
            <DrawerTitle>Filters</DrawerTitle>
            <DrawerDescription>Narrow down the lamps you see.</DrawerDescription>
          </DrawerHeader>
          <Field>
            <FieldLabel>Max price</FieldLabel>
            <NumberInput min={0} step={0.01} value={draft} onValueChange={(value) => setDraft(value)}>
              <NumberInputGroup>
                <NumberInputControl className="px-2 text-start" />
              </NumberInputGroup>
            </NumberInput>
          </Field>
          <DrawerFooter${mark}${snaps ? ' className="translate-y-(--footer-lift)"' : ""}>
            <DrawerClose render={<Button variant="outline" />}>Cancel</DrawerClose>
            <DrawerClose render={<Button />} value="apply">
              Apply
            </DrawerClose>
          </DrawerFooter>
        </DrawerContent>
      </Drawer>
    </div>
  );
}

export { PriceFilter };
`;
};

export { drawerCode };
