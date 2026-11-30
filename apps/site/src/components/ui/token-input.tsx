import { XIcon } from "@phosphor-icons/react";
import {
  TokenInput as TokenInputPrimitive,
  TokenInputEditor as TokenInputEditorPrimitive,
  TokenInputToken as TokenInputTokenPrimitive,
  TokenInputTokenRemove as TokenInputTokenRemovePrimitive,
} from "@ui-sdk/react/token-input";
import { cx } from "@/lib/cx";

const TokenInputEditor = ({
  className,
  ...props
}: React.ComponentProps<typeof TokenInputEditorPrimitive>) => (
  <TokenInputEditorPrimitive
    className={cx(
      "min-h-16 w-full rounded-lg border border-transparent inset-ring bg-clip-padding inset-ring-transparent px-2.5 py-1 text-sm leading-7 outline-none focus-visible:inset-ring-foreground/50 focus-visible:ring-3 focus-visible:ring-ring/50 data-disabled:pointer-events-none data-disabled:opacity-50 disabled:pointer-events-none disabled:opacity-50 data-empty:before:pointer-events-none data-empty:before:float-start data-empty:before:text-muted-foreground data-empty:before:content-[attr(aria-placeholder)] bg-input/50",
      className,
    )}
    {...props}
  />
);

const TokenInputToken = ({
  className,
  ...props
}: React.ComponentProps<typeof TokenInputTokenPrimitive>) => (
  <TokenInputTokenPrimitive
    className={cx(
      "inline-flex h-6 items-center gap-1 rounded-sm bg-background ps-2 pe-0.5 has-data-readonly:pe-2 align-middle text-xs font-medium ring-1 ring-foreground/10 data-selected:ring-2 data-selected:ring-ring data-unresolved:text-destructive",
      className,
    )}
    {...props}
  />
);

const TokenInputTokenRemove = ({
  className,
  children,
  ...props
}: React.ComponentProps<typeof TokenInputTokenRemovePrimitive>) => (
  <TokenInputTokenRemovePrimitive
    className={cx(
      "inline-flex shrink-0 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground outline-none focus-visible:inset-ring-foreground/50 focus-visible:ring-3 focus-visible:ring-ring/50 data-disabled:pointer-events-none data-disabled:opacity-50 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-3.5 size-6 data-readonly:hidden",
      className,
    )}
    {...props}
  >
    {children ?? <XIcon aria-hidden />}
  </TokenInputTokenRemovePrimitive>
);

const TokenInput = (props: React.ComponentProps<typeof TokenInputPrimitive>) => (
  <TokenInputPrimitive {...props} />
);

export { TokenInputEditor, TokenInputToken, TokenInputTokenRemove, TokenInput };
