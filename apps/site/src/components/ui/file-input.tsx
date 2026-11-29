import {
  FileInput as FileInputPrimitive,
  FileInputTrigger as FileInputTriggerPrimitive,
  FileInputDropzone as FileInputDropzonePrimitive,
  FileInputList as FileInputListPrimitive,
  FileInputItem as FileInputItemPrimitive,
  FileInputItemRemove as FileInputItemRemovePrimitive,
} from "@ui-sdk/react/file-input";
import { cx } from "@/lib/cx";

function FileInput({ className, ...props }: React.ComponentProps<typeof FileInputPrimitive>) {
  return <FileInputPrimitive className={cx("flex w-full flex-col gap-2", className)} {...props} />;
}

function FileInputTrigger({
  className,
  ...props
}: React.ComponentProps<typeof FileInputTriggerPrimitive>) {
  return (
    <FileInputTriggerPrimitive
      className={
        props.render
          ? className
          : cx(
              "inline-flex h-8 shrink-0 items-center justify-center gap-1.5 rounded-lg border border-transparent inset-ring bg-clip-padding inset-ring-border bg-background px-2.5 text-sm font-medium transition-[color,background-color,box-shadow] ease-out select-none motion-reduce:transition-none hover:bg-muted aria-expanded:bg-muted dark:inset-ring-input dark:bg-input/30 outline-none focus-visible:inset-ring-foreground/50 focus-visible:ring-3 focus-visible:ring-ring/50 data-disabled:pointer-events-none data-disabled:opacity-50 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
              className,
            )
      }
      {...props}
    />
  );
}

function FileInputDropzone({
  className,
  ...props
}: React.ComponentProps<typeof FileInputDropzonePrimitive>) {
  return (
    <FileInputDropzonePrimitive
      className={cx(
        "flex min-h-32 flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-input p-4 text-center text-sm text-muted-foreground transition-colors data-dragging:border-ring data-dragging:bg-muted data-drag-reject:border-destructive data-disabled:pointer-events-none data-disabled:opacity-50 disabled:pointer-events-none disabled:opacity-50",
        className,
      )}
      {...props}
    />
  );
}

function FileInputList({
  className,
  ...props
}: React.ComponentProps<typeof FileInputListPrimitive>) {
  return <FileInputListPrimitive className={cx("flex flex-col gap-1", className)} {...props} />;
}

function FileInputItem({
  className,
  ...props
}: React.ComponentProps<typeof FileInputItemPrimitive>) {
  return (
    <FileInputItemPrimitive
      className={cx(
        "flex items-center justify-between gap-2 rounded-lg border border-transparent inset-ring bg-clip-padding inset-ring-border px-2.5 py-1.5 text-sm",
        className,
      )}
      {...props}
    />
  );
}

function FileInputItemRemove({
  className,
  ...props
}: React.ComponentProps<typeof FileInputItemRemovePrimitive>) {
  return (
    <FileInputItemRemovePrimitive
      className={cx(
        "inline-flex size-7 shrink-0 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground outline-none focus-visible:inset-ring-foreground/50 focus-visible:ring-3 focus-visible:ring-ring/50 data-disabled:pointer-events-none data-disabled:opacity-50 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
        className,
      )}
      {...props}
    />
  );
}

export {
  FileInput,
  FileInputTrigger,
  FileInputDropzone,
  FileInputList,
  FileInputItem,
  FileInputItemRemove,
};
