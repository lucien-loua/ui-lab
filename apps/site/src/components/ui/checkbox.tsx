import { CheckIcon, MinusIcon } from "@phosphor-icons/react";
import {
  Checkbox as CheckboxPrimitive,
  CheckboxGroup as CheckboxGroupPrimitive,
  CheckboxIndicator as CheckboxIndicatorPrimitive,
} from "@ui-sdk/react/checkbox";
import { useRef } from "react";
import { cx } from "@/lib/cx";

function Checkbox({ className, ...props }: React.ComponentProps<typeof CheckboxPrimitive>) {
  return (
    <CheckboxPrimitive
      data-value={props.value}
      className={cx(
        "peer inline-flex size-4 shrink-0 items-center justify-center rounded-[calc(var(--radius)-6px)] border border-transparent inset-ring bg-clip-padding inset-ring-foreground/45 transition-colors data-checked:inset-ring-primary data-checked:bg-primary data-checked:text-primary-foreground data-indeterminate:inset-ring-primary data-indeterminate:bg-primary data-indeterminate:text-primary-foreground dark:bg-input/30 dark:data-checked:bg-primary dark:data-indeterminate:bg-primary outline-none focus-visible:inset-ring-foreground data-checked:focus-visible:inset-ring-background data-indeterminate:focus-visible:inset-ring-background focus-visible:ring-3 focus-visible:ring-ring/50 aria-invalid:inset-ring-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 data-invalid:inset-ring-destructive data-disabled:pointer-events-none data-disabled:opacity-50 disabled:pointer-events-none disabled:opacity-50",
        className,
      )}
      {...props}
    />
  );
}

// ui-sdk lets `setValue`, which agents call, check unknown values (vercel-labs/ui#1540) and disabled boxes.
function allows(group: HTMLElement | null, next: string[], allValues?: string[]) {
  if (allValues && !next.every((value) => allValues.includes(value))) return false;
  const locked = group?.querySelectorAll<HTMLElement>("[data-disabled][data-value]") ?? [];
  return [...locked].every(
    (box) =>
      (box.getAttribute("aria-checked") === "true") === next.includes(box.dataset.value ?? ""),
  );
}

function CheckboxGroup({
  className,
  onValueChange,
  ...props
}: React.ComponentProps<typeof CheckboxGroupPrimitive>) {
  const group = useRef<HTMLDivElement>(null);
  return (
    <CheckboxGroupPrimitive
      ref={group}
      className={cx("flex flex-col gap-2", className)}
      onValueChange={(value, details) => {
        if (details.reason === "imperative" && !allows(group.current, value, props.allValues)) {
          details.cancel();
          return;
        }
        onValueChange?.(value, details);
      }}
      {...props}
    />
  );
}

function CheckboxIndicator({
  className,
  children,
  ...props
}: React.ComponentProps<typeof CheckboxIndicatorPrimitive>) {
  return (
    <CheckboxIndicatorPrimitive
      className={cx(
        "group/checkbox-indicator flex items-center justify-center transition-[opacity,scale] duration-150 ease-out data-starting-style:scale-50 data-starting-style:opacity-0 data-ending-style:scale-50 data-ending-style:opacity-0 motion-reduce:transition-none [&_svg]:size-3.5",
        className,
      )}
      {...props}
    >
      {children ?? (
        <>
          <CheckIcon
            aria-hidden
            weight="bold"
            className="group-data-indeterminate/checkbox-indicator:hidden"
          />
          <MinusIcon
            aria-hidden
            weight="bold"
            className="hidden group-data-indeterminate/checkbox-indicator:block"
          />
        </>
      )}
    </CheckboxIndicatorPrimitive>
  );
}

export { Checkbox, CheckboxGroup, CheckboxIndicator };
