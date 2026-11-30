import { Button as ButtonPrimitive } from "@ui-sdk/react/button";
import { Input as InputPrimitive } from "@ui-sdk/react/input";
import {
  Toolbar as ToolbarPrimitive,
  ToolbarButton as ToolbarButtonPrimitive,
  ToolbarLink as ToolbarLinkPrimitive,
  ToolbarGroup as ToolbarGroupPrimitive,
  ToolbarInput as ToolbarInputPrimitive,
  ToolbarSeparator as ToolbarSeparatorPrimitive,
} from "@ui-sdk/react/toolbar";
import { cx } from "@/lib/cx";
import { isTypedText } from "@/lib/text-value";

const Toolbar = ({ className, ...props }: React.ComponentProps<typeof ToolbarPrimitive>) => (
  <ToolbarPrimitive
    className={cx(
      "flex w-fit max-w-full flex-wrap items-center gap-1 rounded-lg border border-transparent inset-ring bg-clip-padding inset-ring-border bg-background p-1 data-[orientation=vertical]:flex-col data-[orientation=vertical]:items-stretch data-[orientation=vertical]:**:data-[slot=toggle-group]:flex-col data-[orientation=vertical]:**:data-[slot=toggle-group]:items-stretch data-[orientation=vertical]:**:data-[slot=toggle-group]:w-full",
      className,
    )}
    {...props}
  />
);

const ToolbarButton = ({
  className,
  ...props
}: React.ComponentProps<typeof ToolbarButtonPrimitive>) => (
  <ToolbarButtonPrimitive
    className={cx(
      "inline-flex size-8 shrink-0 items-center justify-center rounded-md transition-colors hover:bg-muted outline-none focus-visible:inset-ring focus-visible:inset-ring-foreground/50 focus-visible:ring-3 focus-visible:ring-ring/50 data-disabled:pointer-events-none data-disabled:opacity-50 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 w-auto min-w-8 px-2 text-sm font-medium data-pressed:bg-muted",
      className,
    )}
    {...props}
  />
);

// Left alone, an agent sees no toolbar link (vercel-labs/ui#1467). Wrapped in a ui-sdk `Button`, it
// is listed and can be pressed, and stays a link.
const ToolbarLink = ({
  className,
  ...props
}: React.ComponentProps<typeof ToolbarLinkPrimitive>) => (
  <ButtonPrimitive
    render={
      <ToolbarLinkPrimitive
        className={cx(
          "inline-flex size-8 shrink-0 items-center justify-center rounded-md transition-colors hover:bg-muted outline-none focus-visible:inset-ring focus-visible:inset-ring-foreground/50 focus-visible:ring-3 focus-visible:ring-ring/50 data-disabled:pointer-events-none data-disabled:opacity-50 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 w-auto px-2 text-sm",
          className,
        )}
        {...props}
      />
    }
  />
);

const ToolbarGroup = ({
  className,
  ...props
}: React.ComponentProps<typeof ToolbarGroupPrimitive>) => (
  <ToolbarGroupPrimitive
    className={cx(
      "flex items-center gap-0.5 data-[orientation=vertical]:flex-col data-[orientation=vertical]:items-stretch",
      className,
    )}
    {...props}
  />
);

// Left alone, an agent sees no toolbar field, so it is a ui-sdk `Input` unless `render` says
// otherwise. That `Input` takes from a script only what a person could type.
const ToolbarInput = ({
  className,
  render,
  onValueChange,
  ...props
}: React.ComponentProps<typeof ToolbarInputPrimitive> & {
  onValueChange?: React.ComponentProps<typeof InputPrimitive>["onValueChange"];
}) => (
  <ToolbarInputPrimitive
    className={cx(
      "min-w-0 rounded-lg border border-transparent inset-ring bg-clip-padding inset-ring-transparent bg-input/50 px-2.5 py-1 text-base transition-colors placeholder:text-foreground/60 md:text-sm dark:bg-input/30 outline-none focus-visible:inset-ring focus-visible:inset-ring-foreground/50 focus-visible:ring-3 focus-visible:ring-ring/50 aria-invalid:inset-ring-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 data-invalid:inset-ring-destructive data-disabled:pointer-events-none data-disabled:opacity-50 disabled:pointer-events-none disabled:opacity-50 h-8 w-32",
      className,
    )}
    render={
      render ?? (
        <InputPrimitive
          onValueChange={(value, details) => {
            if (details.reason === "imperative" && !isTypedText(value, props.maxLength)) {
              details.cancel();
              return;
            }
            onValueChange?.(value, details);
          }}
        />
      )
    }
    {...props}
  />
);

const ToolbarSeparator = ({
  className,
  ...props
}: React.ComponentProps<typeof ToolbarSeparatorPrimitive>) => (
  <ToolbarSeparatorPrimitive
    className={cx(
      "bg-border data-[orientation=horizontal]:h-px data-[orientation=horizontal]:w-full data-[orientation=vertical]:h-5 data-[orientation=vertical]:w-px",
      className,
    )}
    {...props}
  />
);

export { Toolbar, ToolbarButton, ToolbarLink, ToolbarGroup, ToolbarInput, ToolbarSeparator };
