import { Textarea as TextareaPrimitive } from "@ui-sdk/react/textarea";
import {
  TriggerMenuContent as TriggerMenuContentPrimitive,
  TriggerMenu as TriggerMenuPrimitive,
  TriggerMenuItems as TriggerMenuItemsPrimitive,
  TriggerMenuInput as TriggerMenuInputPrimitive,
  TriggerMenuList as TriggerMenuListPrimitive,
  TriggerMenuItem as TriggerMenuItemPrimitive,
  TriggerMenuItemIcon as TriggerMenuItemIconPrimitive,
  TriggerMenuHint as TriggerMenuHintPrimitive,
  TriggerMenuGroup as TriggerMenuGroupPrimitive,
  TriggerMenuGroupLabel as TriggerMenuGroupLabelPrimitive,
  TriggerMenuSeparator as TriggerMenuSeparatorPrimitive,
  TriggerMenuEmpty as TriggerMenuEmptyPrimitive,
  TriggerMenuStatus as TriggerMenuStatusPrimitive,
} from "@ui-sdk/react/trigger-menu";
import { cx } from "@/lib/cx";
import { isTypedText } from "@/lib/text-value";

// An input is a `Textarea` unless `render` says otherwise, so an agent can write in it. Left alone,
// its `open` and `insert` also write into a read-only field, so that `Textarea` cancels the change,
// and text from a script that a person couldn't type, such as past `maxLength`.
// An element of your own passed to `render` has to do the same.
const TriggerMenuInput = ({
  className,
  readOnly,
  render,
  onValueChange,
  ...props
}: React.ComponentProps<typeof TriggerMenuInputPrimitive> & {
  onValueChange?: React.ComponentProps<typeof TextareaPrimitive>["onValueChange"];
}) => (
  <TriggerMenuInputPrimitive
    className={cx(
      "w-full min-w-0 rounded-lg border border-transparent inset-ring bg-clip-padding inset-ring-transparent bg-input/50 px-2.5 text-base transition-colors placeholder:text-foreground/60 md:text-sm outline-none focus-visible:inset-ring-foreground/50 focus-visible:ring-3 focus-visible:ring-ring/50 aria-invalid:inset-ring-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 data-invalid:inset-ring-destructive data-disabled:pointer-events-none data-disabled:opacity-50 disabled:pointer-events-none disabled:opacity-50 h-auto min-h-16 py-2",
      className,
    )}
    readOnly={readOnly}
    render={
      render ?? (
        <TextareaPrimitive
          onValueChange={(value, details) => {
            const untypable =
              details.reason === "imperative" && !isTypedText(value, props.maxLength);
            if (readOnly === true || untypable) {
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

const TriggerMenuList = ({
  className,
  ...props
}: React.ComponentProps<typeof TriggerMenuListPrimitive>) => (
  <TriggerMenuListPrimitive className={cx("flex flex-col", className)} {...props} />
);

const TriggerMenuItem = ({
  className,
  ...props
}: React.ComponentProps<typeof TriggerMenuItemPrimitive>) => (
  <TriggerMenuItemPrimitive
    className={cx(
      "relative flex w-full cursor-default items-center gap-1.5 rounded-md px-1.5 py-1 text-sm outline-none select-none data-highlighted:bg-foreground/10 data-highlighted:text-accent-foreground data-disabled:pointer-events-none data-disabled:opacity-50 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
      className,
    )}
    {...props}
  />
);

const TriggerMenuItemIcon = ({
  className,
  ...props
}: React.ComponentProps<typeof TriggerMenuItemIconPrimitive>) => (
  <TriggerMenuItemIconPrimitive className={cx("text-muted-foreground", className)} {...props} />
);

const TriggerMenuHint = ({
  className,
  ...props
}: React.ComponentProps<typeof TriggerMenuHintPrimitive>) => (
  <TriggerMenuHintPrimitive
    className={cx("ms-auto ps-4 text-xs tracking-widest text-muted-foreground", className)}
    {...props}
  />
);

const TriggerMenuGroup = ({
  className,
  ...props
}: React.ComponentProps<typeof TriggerMenuGroupPrimitive>) => (
  <TriggerMenuGroupPrimitive className={cx("", className)} {...props} />
);

const TriggerMenuGroupLabel = ({
  className,
  ...props
}: React.ComponentProps<typeof TriggerMenuGroupLabelPrimitive>) => (
  <TriggerMenuGroupLabelPrimitive
    className={cx("px-1.5 py-1 text-xs font-medium text-muted-foreground", className)}
    {...props}
  />
);

const TriggerMenuSeparator = ({
  className,
  ...props
}: React.ComponentProps<typeof TriggerMenuSeparatorPrimitive>) => (
  <TriggerMenuSeparatorPrimitive
    className={cx("-mx-1 my-1 h-px bg-border", className)}
    {...props}
  />
);

const TriggerMenuEmpty = ({
  className,
  ...props
}: React.ComponentProps<typeof TriggerMenuEmptyPrimitive>) => (
  <TriggerMenuEmptyPrimitive
    className={cx("py-6 text-center text-sm text-muted-foreground empty:hidden", className)}
    {...props}
  />
);

const TriggerMenuStatus = ({
  className,
  ...props
}: React.ComponentProps<typeof TriggerMenuStatusPrimitive>) => (
  <TriggerMenuStatusPrimitive
    className={cx("px-1.5 py-1 text-xs font-medium text-muted-foreground empty:hidden", className)}
    {...props}
  />
);

const TriggerMenu = <T = string,>(props: React.ComponentProps<typeof TriggerMenuPrimitive<T>>) => (
  <TriggerMenuPrimitive<T> {...props} />
);

const TriggerMenuItems = (props: React.ComponentProps<typeof TriggerMenuItemsPrimitive>) => (
  <TriggerMenuItemsPrimitive {...props} />
);

const TriggerMenuContent = ({
  className,
  ...props
}: React.ComponentProps<typeof TriggerMenuContentPrimitive>) => (
  <TriggerMenuContentPrimitive
    className={cx(
      "origin-(--transform-origin) dark isolate rounded-lg border-0 inset-ring-0 bg-popover/70 text-sm text-popover-foreground shadow-md ring-1 ring-foreground/10 outline-none backdrop-blur-2xl backdrop-saturate-150 max-h-(--available-height) min-w-32 overflow-y-auto scrollbar-none p-1",
      className,
    )}
    {...props}
  />
);

export {
  TriggerMenuInput,
  TriggerMenuList,
  TriggerMenuItem,
  TriggerMenuItemIcon,
  TriggerMenuHint,
  TriggerMenuGroup,
  TriggerMenuGroupLabel,
  TriggerMenuSeparator,
  TriggerMenuEmpty,
  TriggerMenuStatus,
  TriggerMenuContent,
  TriggerMenu,
  TriggerMenuItems,
};
