import { CircleNotchIcon } from "@phosphor-icons/react";
import { createSwitchController } from "@ui-sdk/core/switch";
import { withSource } from "@ui-sdk/react/observe";
import {
  Switch as SwitchPrimitive,
  SwitchThumb as SwitchThumbPrimitive,
} from "@ui-sdk/react/switch";
import { useRef, useState } from "react";
import { cx } from "@/lib/cx";

type Source = Parameters<typeof withSource>[0];

// With `onSave`, the new state shows once it resolves. The reason can't tell our own change
// apart: an agent's is "imperative" too, so letting that reason through would never save it: vercel-labs/ui#1538.
function Switch({
  className,
  onSave,
  onSaveError,
  onCheckedChange,
  controller,
  ...props
}: React.ComponentProps<typeof SwitchPrimitive> & {
  onSave?: (checked: boolean, details: { source: Source }) => Promise<unknown>;
  onSaveError?: (error: unknown) => void;
}) {
  const [own] = useState(createSwitchController);
  const [saving, setSaving] = useState(false);
  const pending = useRef(false);
  const committing = useRef(false);
  const target = controller ?? own;

  const save = async (checked: boolean, source: Source) => {
    if (!onSave) return;
    pending.current = true;
    setSaving(true);
    try {
      await onSave(checked, { source });
      committing.current = true;
      withSource(source, () => target.setChecked(checked));
    } catch (error) {
      onSaveError?.(error);
    } finally {
      committing.current = false;
      pending.current = false;
      setSaving(false);
    }
  };

  return (
    <SwitchPrimitive
      className={cx(
        "peer group/switch relative inline-flex h-[18.4px] w-8 shrink-0 items-center rounded-none border border-transparent transition-[background-color,box-shadow] duration-150 ease-out motion-reduce:transition-none data-checked:bg-primary data-unchecked:bg-foreground/45 outline-none bg-clip-padding inset-ring inset-ring-transparent aria-busy:cursor-progress focus-visible:inset-ring-foreground/50 focus-visible:ring-3 focus-visible:ring-ring/50 aria-invalid:inset-ring aria-invalid:inset-ring-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 data-disabled:pointer-events-none data-disabled:opacity-50 disabled:pointer-events-none disabled:opacity-50",
        className,
      )}
      aria-busy={onSave ? saving : undefined}
      {...props}
      controller={target}
      onCheckedChange={(checked, details) => {
        if (!onSave || committing.current || details.reason === "reset") {
          onCheckedChange?.(checked, details);
          return;
        }
        details.cancel();
        if (!pending.current) void save(checked, details.source);
      }}
    />
  );
}

function SwitchThumb({
  className,
  children,
  ...props
}: React.ComponentProps<typeof SwitchThumbPrimitive>) {
  return (
    <SwitchThumbPrimitive
      className={cx(
        "pointer-events-none mx-0.5 flex size-3 items-center justify-center rounded-none bg-background transition-transform duration-150 ease-out motion-reduce:transition-none data-checked:translate-x-3.5 data-unchecked:translate-x-0 rtl:data-checked:-translate-x-3.5 dark:data-checked:bg-primary-foreground dark:data-unchecked:bg-foreground",
        className,
      )}
      {...props}
    >
      {children ?? (
        <CircleNotchIcon
          aria-hidden="true"
          className="hidden size-2.5 animate-spin text-foreground group-aria-busy/switch:block motion-reduce:animate-pulse dark:in-data-checked:text-primary dark:in-data-unchecked:text-background"
        />
      )}
    </SwitchThumbPrimitive>
  );
}

export { Switch, SwitchThumb };
