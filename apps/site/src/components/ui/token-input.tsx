import { XIcon } from "@phosphor-icons/react";
import {
  TokenInput as TokenInputPrimitive,
  TokenInputEditor as TokenInputEditorPrimitive,
  TokenInputToken as TokenInputTokenPrimitive,
  TokenInputTokenRemove as TokenInputTokenRemovePrimitive,
} from "@ui-sdk/react/token-input";
import { cx } from "@/lib/cx";

function TokenInputEditor({
  className,
  ...props
}: React.ComponentProps<typeof TokenInputEditorPrimitive>) {
  return (
    <TokenInputEditorPrimitive
      className={cx(
        "min-h-16 w-full rounded-lg border border-transparent inset-ring bg-clip-padding inset-ring-transparent px-2.5 py-2 text-sm outline-none focus-visible:inset-ring-foreground/50 focus-visible:ring-3 focus-visible:ring-ring/50 data-disabled:pointer-events-none data-disabled:opacity-50 disabled:pointer-events-none disabled:opacity-50 data-empty:before:pointer-events-none data-empty:before:float-start data-empty:before:text-muted-foreground data-empty:before:content-[attr(aria-placeholder)] bg-input/50",
        className,
      )}
      {...props}
    />
  );
}

function TokenInputToken({
  className,
  ...props
}: React.ComponentProps<typeof TokenInputTokenPrimitive>) {
  return (
    <TokenInputTokenPrimitive
      className={cx(
        "inline-flex items-center gap-1 rounded-md bg-muted px-1.5 text-xs font-medium data-selected:ring-2 data-selected:ring-ring data-unresolved:text-destructive",
        className,
      )}
      {...props}
    />
  );
}

function TokenInputTokenRemove({
  className,
  children,
  ...props
}: React.ComponentProps<typeof TokenInputTokenRemovePrimitive>) {
  return (
    <TokenInputTokenRemovePrimitive
      className={cx(
        "inline-flex shrink-0 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground outline-none focus-visible:inset-ring-foreground/50 focus-visible:ring-3 focus-visible:ring-ring/50 data-disabled:pointer-events-none data-disabled:opacity-50 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 size-4",
        className,
      )}
      {...props}
    >
      {children ?? <XIcon aria-hidden />}
    </TokenInputTokenRemovePrimitive>
  );
}

function TokenInput(props: React.ComponentProps<typeof TokenInputPrimitive>) {
  return <TokenInputPrimitive {...props} />;
}

export { TokenInputEditor, TokenInputToken, TokenInputTokenRemove, TokenInput };
